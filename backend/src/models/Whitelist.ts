import mongoose, { Schema, Document } from 'mongoose';
import { IWhitelist } from '../types';

export interface IWhitelistDocument extends IWhitelist, Document {}

const WhitelistSchema = new Schema<IWhitelistDocument>(
  {
    macAddress: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    hostname: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    addedBy: {
      type: String,
      required: true,
    },
    addedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

WhitelistSchema.index({ macAddress: 1 });

export default mongoose.model<IWhitelistDocument>('Whitelist', WhitelistSchema);
