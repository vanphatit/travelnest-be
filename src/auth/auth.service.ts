import { Injectable, BadRequestException, UnauthorizedException, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../schemas/user.schema';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { MailerService } from '../mailer/mailer.service';
import * as jwt from 'jsonwebtoken';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import type { Request as ExpressRequest, Response as ExpressResponse } from 'express';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(User.name) private userModel: Model<User>,
        private readonly mailer: MailerService,
        @Inject(CACHE_MANAGER) private cacheManager: Cache,
    ) { }

    private jwtSecret() {
        return process.env.JWT_SECRET ?? 'CHANGE_THIS_SECRET';
    }

    async register(dto: RegisterDto) {
        const existing = await this.userModel.findOne({ email: dto.email.toLowerCase() }).exec();
        if (existing) throw new BadRequestException('Email already registered');

        const passwordHash = await bcrypt.hash(dto.password, 10);
        const verifyToken = uuidv4();
        const verifyTokenExpires = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24h

        console.log('🔧 Creating user with token:', verifyToken);

        // Generate unique username
        let username = dto.username ?? dto.email.split('@')[0];
        const existingUsername = await this.userModel.findOne({ username }).exec();
        if (existingUsername) {
            // Add timestamp to make it unique
            username = username + '_' + Date.now();
        }

        const userData = {
            email: dto.email.toLowerCase(),
            passwordHash,
            username,
            fullname: dto.fullname ?? undefined,
            role: 'traveler',
            isVerified: false,
            verifyToken,
            verifyTokenExpires,
        };

        console.log('🔧 User data:', { ...userData, passwordHash: '[HIDDEN]' });

        try {
            const created = await this.userModel.create(userData);
            console.log('✅ User created with ID:', created._id);
            console.log('✅ Verification token saved:', created.verifyToken);

            // send verification
            try {
                await this.mailer.sendVerification(created.email, verifyToken);
            } catch (err) {
                console.error('❌ Email send failed:', err);
            }

            return { ok: true };
        } catch (error) {
            console.error('❌ User creation failed:', error);
            throw new BadRequestException('Failed to create user: ' + error.message);
        }
    } async verifyEmail(token: string) {
        console.log('🔧 Looking for verification token:', token);

        const user = await this.userModel.findOne({ verifyToken: token }).exec();
        console.log('🔧 Found user:', user ? { id: user._id, email: user.email, token: user.verifyToken } : 'NOT FOUND');

        if (!user) {
            // Debug: check if token exists anywhere
            const allUsers = await this.userModel.find({}, 'email verifyToken').exec();
            console.log('🔧 All users with tokens:', allUsers);
            throw new BadRequestException('Invalid token');
        }

        if (user.verifyTokenExpires && user.verifyTokenExpires < new Date()) {
            console.log('🔧 Token expired:', user.verifyTokenExpires);
            throw new BadRequestException('Token expired');
        }

        console.log('✅ Verifying user:', user.email);
        user.isVerified = true;
        user.verifyToken = undefined;
        user.verifyTokenExpires = undefined;
        await user.save();
        console.log('✅ User verified successfully');

        return { ok: true };
    }

    async login(email: string, password: string) {
        const user = await this.userModel.findOne({ email: email.toLowerCase() }).exec();
        if (!user) throw new UnauthorizedException('Invalid credentials');
        const match = await bcrypt.compare(password, user.passwordHash);
        if (!match) throw new UnauthorizedException('Invalid credentials');
        if (!user.isVerified) throw new UnauthorizedException('Email not verified');

        const payload = { sub: user._id.toString(), email: user.email };
        const token = jwt.sign(payload, this.jwtSecret(), { expiresIn: '7d' });
        return { token, user: { id: user._id.toString(), email: user.email } };
    }

    verifyToken(token: string) {
        try {
            return jwt.verify(token, this.jwtSecret()) as any;
        } catch (err) {
            return null;
        }
    }

    async findUserById(id: string) {
        return this.userModel.findById(id).select('-passwordHash').exec();
    }

    // Debug method - remove in production
    async getAllUsersForDebug() {
        if (process.env.NODE_ENV === 'production') {
            return { error: 'Debug method disabled in production' };
        }
        return this.userModel.find({}, 'email username role isVerified verifyToken verifyTokenExpires').exec();
    }

    // Google OAuth Methods
    async validateGoogleUser(googleProfile: any) {
        console.log('🎯 Validating Google user:', googleProfile);

        const { googleId, email, fullname, avatar, provider } = googleProfile;

        if (!email) {
            throw new BadRequestException('Email not provided by Google');
        }

        // Check if user already exists with this email
        let user = await this.userModel.findOne({ email: email.toLowerCase() }).exec();

        if (user) {
            console.log('✅ Existing user found, updating Google info');
            // Update user with Google info if not already set
            if (!user.googleId) {
                user.googleId = googleId;
            }
            if (!user.avatar && avatar) {
                user.avatar = avatar;
            }
            if (!user.fullname && fullname) {
                user.fullname = fullname;
            }
            // Auto-verify if coming from Google
            if (!user.isVerified) {
                user.isVerified = true;
                user.verifyToken = undefined;
                user.verifyTokenExpires = undefined;
            }
            await user.save();
            console.log('✅ Updated existing user with Google info');
        } else {
            console.log('🔧 Creating new user from Google profile');

            // Generate unique username from email
            let username = email.split('@')[0];
            const existingUsername = await this.userModel.findOne({ username }).exec();
            if (existingUsername) {
                username = username + '_' + Date.now();
            }

            // Create new user
            const userData = {
                email: email.toLowerCase(),
                googleId,
                username,
                fullname,
                avatar,
                role: 'traveler', // Default role for OAuth users
                isVerified: true, // Auto-verify Google users
                passwordHash: '', // No password for OAuth users
            };

            user = await this.userModel.create(userData);
            console.log('✅ Created new Google user with ID:', user._id);
        }

        return user;
    }

    async loginWithGoogle(googleProfile: any) {
        const user = await this.validateGoogleUser(googleProfile);

        const payload = {
            sub: user._id.toString(),
            email: user.email,
            provider: 'google'
        };

        const token = jwt.sign(payload, this.jwtSecret(), { expiresIn: '7d' });

        return {
            token,
            user: {
                id: user._id.toString(),
                email: user.email,
                fullname: user.fullname,
                avatar: user.avatar,
                role: user.role,
                provider: 'google'
            }
        };
    }

    async logout(req: ExpressRequest, res: ExpressResponse) {
        const token = (req as any).cookies?.token;
        if (token) {
            await this.cacheManager.set(`blacklist:${token}`, true, 60 * 60 * 24);
        }
        (res as any).cookie('token', '', { expires: new Date(0) }); // clear cookie
        return { ok: true, message: 'Logout successful' };
    }

    


}
