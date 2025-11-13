import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';
import { CacheModule } from '@nestjs/cache-manager';
import { User, UserSchema } from '../schemas/user.schema';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { ProfileController } from './profile.controller';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { GoogleStrategy } from './strategies/google.strategy';
import { MailerService } from '../mailer/mailer.service';

@Module({
    imports: [
        CacheModule.register(),
        PassportModule.register({ defaultStrategy: 'google' }),
        MongooseModule.forFeature([
            { name: User.name, schema: UserSchema },
        ])
    ],
    providers: [
        AuthService,
        MailerService,
        JwtAuthGuard,
        RolesGuard,
        GoogleAuthGuard,
        GoogleStrategy
    ],
    controllers: [AuthController, ProfileController],
    exports: [AuthService, JwtAuthGuard, RolesGuard, GoogleAuthGuard],
})
export class AuthModule { }
