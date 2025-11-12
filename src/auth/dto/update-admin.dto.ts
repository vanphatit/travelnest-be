import { IsOptional, IsString, IsArray } from 'class-validator';

export class UpdateAdminDto {
    @IsOptional()
    @IsString()
    fullname?: string;

    @IsOptional()
    @IsString()
    avatar?: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsArray()
    permissions?: string[];

    @IsOptional()
    @IsString()
    department?: string;

    @IsOptional()
    @IsString()
    level?: string;
}