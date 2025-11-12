import { Schema, SchemaFactory } from '@nestjs/mongoose';
import { Prop } from '@nestjs/mongoose';
import { User } from './user.schema';
import { Types } from 'mongoose';

@Schema()
export class Host extends User {
    @Prop({ default: 'host' })
    declare role: 'host';

    @Prop()
    companyName?: string;

    @Prop({ type: [{ type: Types.ObjectId, ref: 'Property' }], default: [] })
    propertyIds: Types.ObjectId[];

    @Prop({ default: 0 })
    ratingAverage: number;

    @Prop({ default: 0 })
    totalReviews: number;

    @Prop()
    businessLicense?: string;

    @Prop({ type: Object })
    bankInfo?: {
        accountNumber?: string;
        bankName?: string;
        accountHolder?: string;
    };

    @Prop({ default: false })
    isVerifiedHost: boolean;
}

export const HostSchema = SchemaFactory.createForClass(Host);