import mongoose, { Schema, Document } from 'mongoose';
import { DeviceStatus, IDevice } from '../types';

export interface IDeviceDocument extends IDevice, Document {}

const DeviceSchema = new Schema<IDeviceDocument>(
  {
    ipAddress: {
      type: String,
      required: true,
      trim: true,
    },
    macAddress: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    hostname: {
      type: String,
      trim: true,
    },
    vendor: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(DeviceStatus),
      default: DeviceStatus.PENDING,
      required: true,
    },
    firstSeen: {
      type: Date,
      default: Date.now,
      required: true,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
      required: true,
    },
    approvedBy: {
      type: String,
    },
    approvedAt: {
      type: Date,
    },
    rejectedBy: {
      type: String,
    },
    rejectedAt: {
      type: Date,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

DeviceSchema.index({ macAddress: 1 });
DeviceSchema.index({ ipAddress: 1 });
DeviceSchema.index({ status: 1 });
DeviceSchema.index({ lastSeen: -1 });

export default mongoose.model<IDeviceDocument>('Device', DeviceSchema);
