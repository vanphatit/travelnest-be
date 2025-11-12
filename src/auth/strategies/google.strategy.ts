import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor() {
        super({
            clientID: process.env.GOOGLE_CLIENT_ID || '',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
            callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:9091/auth/google/callback',
            scope: ['email', 'profile'],
        });
    }

    async validate(accessToken: string, refreshToken: string, profile: any, done: VerifyCallback): Promise<any> {
        console.log('🎯 Google OAuth Profile:', {
            id: profile.id,
            email: profile.emails[0]?.value,
            name: profile.displayName,
            photo: profile.photos[0]?.value,
            provider: profile.provider
        });

        const { id, displayName, emails, photos } = profile;

        const user = {
            googleId: id,
            email: emails[0]?.value,
            fullname: displayName,
            avatar: photos[0]?.value,
            provider: 'google',
            accessToken,
        };

        done(null, user);
    }
}