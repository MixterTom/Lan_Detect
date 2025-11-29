import mongoose, { Schema, Document } from 'mongoose';
import { EventType, IEvent } from '../types';

export interface IEventDocument extends IEvent, Document {}

const EventSchema = new Schema<IEventDocument>(
  {
    deviceId: {
      type: String,
      required: true,
    },
    eventType: {
      type: String,
      enum: Object.values(EventType),
      required: true,
    },
    ipAddress: {
      type: String,
      required: true,
    },
    macAddress: {
      type: String,
      required: true,
      uppercase: true,
    },
    hostname: {
      type: String,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      required: true,
    },
    details: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

EventSchema.index({ deviceId: 1 });
EventSchema.index({ eventType: 1 });
EventSchema.index({ timestamp: -1 });
EventSchema.index({ macAddress: 1 });

export default mongoose.model<IEventDocument>('Event', EventSchema);
