import { IsOptional, IsString, IsNumber, IsArray, IsBoolean } from 'class-validator';

export class UpdateTravelerDto {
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
    @IsNumber()
    budget?: number;

    @IsOptional()
    @IsArray()
    preferredDestinations?: string[];

    @IsOptional()
    @IsString()
    travelStyle?: string;

    @IsOptional()
    @IsString()
    accommodationType?: string;
}