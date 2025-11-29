import mongoose, { Schema, Document } from 'mongoose';
import { AlertChannel, IAlert } from '../types';

export interface IAlertDocument extends IAlert, Document {}

const AlertSchema = new Schema<IAlertDocument>(
  {
    eventId: {
      type: String,
      required: true,
    },
    channel: {
      type: String,
      enum: Object.values(AlertChannel),
      required: true,
    },
    recipient: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    sentAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    success: {
      type: Boolean,
      required: true,
    },
    error: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

AlertSchema.index({ eventId: 1 });
AlertSchema.index({ sentAt: -1 });

export default mongoose.model<IAlertDocument>('Alert', AlertSchema);
