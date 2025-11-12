import { Schema, SchemaFactory } from '@nestjs/mongoose';
import { Prop } from '@nestjs/mongoose';
import { User } from './user.schema';

@Schema()
export class Admin extends User {
    @Prop({ default: 'admin' })
    declare role: 'admin';

    @Prop({ type: [String], default: [] })
    permissions: string[];

    @Prop()
    lastLogin?: Date;

    @Prop()
    department?: string;

    @Prop({ default: 'admin' })
    level: string; // admin, super-admin, moderator

    @Prop({ type: Object })
    accessLog?: {
        loginCount?: number;
        lastLoginIp?: string;
        failedAttempts?: number;
    };
}

export const AdminSchema = SchemaFactory.createForClass(Admin);