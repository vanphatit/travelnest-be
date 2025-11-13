import { Controller, Post, Body, Res, Get, Query, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import type { Response, Request } from 'express';

@Controller('auth')
export class AuthController {
    constructor(private readonly auth: AuthService) { }

    @Post('register')
    async register(@Body() dto: RegisterDto) {
        return this.auth.register(dto);
    }

    @Get('verify')
    async verify(@Query('token') token: string, @Res() res: Response) {
        await this.auth.verifyEmail(token);
        // redirect to a frontend page (configurable)
        const redirect = process.env.FRONTEND_URL ?? 'http://localhost:3000';
        return res.redirect(302, `${redirect}/auth/verified`);
    }

    @Post('login')
    async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
        const { token, user } = await this.auth.login(dto.email, dto.password);
        res.cookie('token', token, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            maxAge: 1000 * 60 * 60 * 24 * 7,
        });
        return { ok: true, user };
    }

    // Google OAuth Routes
    @Get('google')
    @UseGuards(GoogleAuthGuard)
    async googleAuth(@Req() req: Request) {
        // This route initiates the Google OAuth flow
        // The actual redirect is handled by the GoogleAuthGuard
    }

    @Get('google/callback')
    @UseGuards(GoogleAuthGuard)
    async googleAuthCallback(@Req() req: Request & { user: any }, @Res() res: Response) {
        console.log('🎯 Google OAuth callback received:', req.user);

        try {
            const { token, user } = await this.auth.loginWithGoogle(req.user);

            // Set JWT token in cookie
            res.cookie('token', token, {
                httpOnly: true,
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production',
                maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
            });

            console.log('✅ Google OAuth successful, redirecting user');

            // Redirect to frontend with success
            const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
            return res.redirect(`${frontendUrl}/auth/success?provider=google`);

        } catch (error) {
            console.error('❌ Google OAuth error:', error);
            const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
            return res.redirect(`${frontendUrl}/auth/error?message=oauth_failed`);
        }
    }

    // Debug endpoint - remove in production
    @Get('debug/users')
    async debugUsers() {
        if (process.env.NODE_ENV === 'production') {
            return { error: 'Debug endpoint disabled in production' };
        }
        return this.auth.getAllUsersForDebug();
    }

    @Post('logout')
    logout(@Req() req: any, @Res({ passthrough: true }) res: Response) {
        return this.auth.logout(req, res);
    }
}