import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private authService: AuthService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const token = request.cookies?.token;

        if (!token) {
            throw new UnauthorizedException('No token provided');
        }

        const payload = this.authService.verifyToken(token);
        if (!payload) {
            throw new UnauthorizedException('Invalid token');
        }

        // Load full user data to get role
        const user = await this.authService.findUserById(payload.sub);
        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        // Include both payload and user role info
        request.user = {
            ...payload,
            role: user.role,
            email: user.email,
            isVerified: user.isVerified,
            isActive: user.isActive
        };

        console.log('🔐 JwtAuthGuard - User loaded:', { id: payload.sub, role: user.role });
        return true;
    }
}