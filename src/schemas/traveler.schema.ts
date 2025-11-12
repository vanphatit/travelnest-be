import { Schema, SchemaFactory } from '@nestjs/mongoose';
import { Prop } from '@nestjs/mongoose';
import { User } from './user.schema';
import { Types } from 'mongoose';

@Schema()
export class Traveler extends User {
    @Prop({ default: 'traveler' })
    declare role: 'traveler';

    @Prop({ default: 0 })
    point: number;

    @Prop({ default: 'Bronze' })
    rank: string;

    @Prop({ type: [{ type: Types.ObjectId, ref: 'Booking' }], default: [] })
    historyBooking: Types.ObjectId[];

    @Prop({ type: Object })
    preferences?: {
        budget?: number;
        preferredDestinations?: string[];
        travelStyle?: string;
        accommodationType?: string;
    };
}

export const TravelerSchema = SchemaFactory.createForClass(Traveler);