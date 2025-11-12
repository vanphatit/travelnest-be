import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type Role = 'traveler' | 'host' | 'admin' | 'user';

@Schema({ timestamps: true, discriminatorKey: 'role' })
export class User extends Document {
    // Basic account
    @Prop({ required: true, unique: true })
    email: string;

    @Prop()
    passwordHash: string;

    // OAuth fields
    @Prop()
    googleId?: string;

    @Prop()
    provider?: string; // 'local', 'google', etc.

    @Prop({ required: true, unique: true })
    username: string;

    @Prop()
    fullname?: string;

    @Prop()
    avatar?: string;

    @Prop()
    phone?: string;

    @Prop({ default: 'user' })
    role: Role;

    @Prop({ default: true })
    isActive: boolean;

    @Prop({ default: false })
    isVerified: boolean;

    // Verification / reset
    @Prop()
    verifyToken?: string;

    @Prop()
    verifyTokenExpires?: Date;

    @Prop()
    resetPasswordToken?: string;

    @Prop()
    resetPasswordExpires?: Date;

    // Auditing
    @Prop()
    createdBy?: Types.ObjectId;

    @Prop()
    updatedBy?: Types.ObjectId;

    @Prop({ default: false })
    isDeleted?: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
