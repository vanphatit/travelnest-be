import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  UseGuards,
  Req,
  BadRequestException,
  Param,
  Query,
  NotFoundException,
} from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { AuthService } from './auth.service';
import { UpdateTravelerDto } from './dto/update-traveler.dto';
import { UpdateHostDto } from './dto/update-host.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import type { Request } from 'express';

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  async getProfile(@Req() req: Request & { user: any }) {
    const user = await this.authService.findUserById(req.user.sub);
    if (!user) {
      throw new BadRequestException('User not found');
    }
    return {
      id: user._id,
      email: user.email,
      username: user.username,
      fullname: user.fullname,
      avatar: user.avatar,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      isVerified: user.isVerified,
      // Include role-specific data based on discriminator
      ...(user.role === 'traveler' && user.toObject ? user.toObject() : {}),
      ...(user.role === 'host' && user.toObject ? user.toObject() : {}),
      ...(user.role === 'admin' && user.toObject ? user.toObject() : {}),
    };
  }

  @Put('traveler')
  @UseGuards(RolesGuard)
  @Roles('traveler')
  async updateTravelerProfile(
    @Req() req: Request & { user: any },
    @Body() dto: UpdateTravelerDto,
  ) {
    const user = await this.authService.findUserById(req.user.sub);
    if (!user || user.role !== 'traveler') {
      throw new BadRequestException('User not found or not a traveler');
    }

    // Update basic fields
    if (dto.fullname !== undefined) user.fullname = dto.fullname;
    if (dto.avatar !== undefined) user.avatar = dto.avatar;
    if (dto.phone !== undefined) user.phone = dto.phone;

    // Update traveler preferences
    if (!user.get('preferences')) {
      user.set('preferences', {});
    }
    if (dto.budget !== undefined) user.set('preferences.budget', dto.budget);
    if (dto.preferredDestinations !== undefined)
      user.set('preferences.preferredDestinations', dto.preferredDestinations);
    if (dto.travelStyle !== undefined)
      user.set('preferences.travelStyle', dto.travelStyle);
    if (dto.accommodationType !== undefined)
      user.set('preferences.accommodationType', dto.accommodationType);

    await user.save();
    return { ok: true };
  }

  @Put('host')
  @UseGuards(RolesGuard)
  @Roles('host')
  async updateHostProfile(
    @Req() req: Request & { user: any },
    @Body() dto: UpdateHostDto,
  ) {
    const user = await this.authService.findUserById(req.user.sub);
    if (!user || user.role !== 'host') {
      throw new BadRequestException('User not found or not a host');
    }

    // Update basic fields
    if (dto.fullname !== undefined) user.fullname = dto.fullname;
    if (dto.avatar !== undefined) user.avatar = dto.avatar;
    if (dto.phone !== undefined) user.phone = dto.phone;
    if (dto.companyName !== undefined) user.set('companyName', dto.companyName);
    if (dto.businessLicense !== undefined)
      user.set('businessLicense', dto.businessLicense);

    // Update bank info
    if (dto.accountNumber || dto.bankName || dto.accountHolder) {
      const bankInfo = user.get('bankInfo') || {};
      if (dto.accountNumber !== undefined)
        bankInfo.accountNumber = dto.accountNumber;
      if (dto.bankName !== undefined) bankInfo.bankName = dto.bankName;
      if (dto.accountHolder !== undefined)
        bankInfo.accountHolder = dto.accountHolder;
      user.set('bankInfo', bankInfo);
    }

    await user.save();
    return { ok: true };
  }

  @Put('admin')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async updateAdminProfile(
    @Req() req: Request & { user: any },
    @Body() dto: UpdateAdminDto,
  ) {
    const user = await this.authService.findUserById(req.user.sub);
    if (!user || user.role !== 'admin') {
      throw new BadRequestException('User not found or not an admin');
    }

    // Update basic fields
    if (dto.fullname !== undefined) user.fullname = dto.fullname;
    if (dto.avatar !== undefined) user.avatar = dto.avatar;
    if (dto.phone !== undefined) user.phone = dto.phone;
    if (dto.permissions !== undefined) user.set('permissions', dto.permissions);
    if (dto.department !== undefined) user.set('department', dto.department);
    if (dto.level !== undefined) user.set('level', dto.level);

    await user.save();
    return { ok: true };
  }

  // CRUD Operations for Admin
  @Get('users')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async getAllUsers(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('role') role?: string,
    @Query('search') search?: string,
  ) {
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const skip = (pageNum - 1) * limitNum;

    // Build filter query
    const filter: any = { isDeleted: { $ne: true } };
    if (role) {
      filter.role = role;
    }
    if (search) {
      filter.$or = [
        { email: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { fullname: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await this.authService.findUsers(filter, skip, limitNum);
    const total = await this.authService.countUsers(filter);

    return {
      users: users.map((user: any) => ({
        id: user._id,
        email: user.email,
        username: user.username,
        fullname: user.fullname,
        avatar: user.avatar,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    };
  }

  @Get('users/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async getUserById(@Param('id') id: string) {
    const user = await this.authService.findUserById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user._id,
      email: user.email,
      username: user.username,
      fullname: user.fullname,
      avatar: user.avatar,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      isVerified: user.isVerified,
      createdAt: (user as any).createdAt,
      updatedAt: (user as any).updatedAt,
      // Include role-specific data
      ...(user.toObject ? user.toObject() : {}),
    };
  }

  @Delete('users/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async deleteUser(
    @Param('id') id: string,
    @Req() req: Request & { user: any },
  ) {
    const user = await this.authService.findUserById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.sub) {
      throw new BadRequestException('Cannot delete your own account');
    }

    // Soft delete
    await this.authService.softDeleteUser(id, req.user.sub);
    return { ok: true, message: 'User deleted successfully' };
  }

  @Put('users/:id/toggle-status')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async toggleUserStatus(
    @Param('id') id: string,
    @Req() req: Request & { user: any },
  ) {
    const user = await this.authService.findUserById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prevent admin from deactivating themselves
    if (user._id.toString() === req.user.sub) {
      throw new BadRequestException('Cannot change your own status');
    }

    const newStatus = !user.isActive;
    await this.authService.updateUserStatus(id, newStatus, req.user.sub);

    return {
      ok: true,
      message: `User ${newStatus ? 'activated' : 'deactivated'} successfully`,
      isActive: newStatus,
    };
  }
}
