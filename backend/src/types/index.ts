export enum DeviceStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum EventType {
  DEVICE_DETECTED = 'DEVICE_DETECTED',
  DEVICE_APPROVED = 'DEVICE_APPROVED',
  DEVICE_REJECTED = 'DEVICE_REJECTED',
  UNAUTHORIZED_ACCESS = 'UNAUTHORIZED_ACCESS',
  DEVICE_OFFLINE = 'DEVICE_OFFLINE',
  DEVICE_ONLINE = 'DEVICE_ONLINE',
}

export enum AlertChannel {
  EMAIL = 'EMAIL',
  TELEGRAM = 'TELEGRAM',
  WEB = 'WEB',
}

export interface IDevice {
  ipAddress: string;
  macAddress: string;
  hostname?: string;
  vendor?: string;
  status: DeviceStatus;
  firstSeen: Date;
  lastSeen: Date;
  approvedBy?: string;
  approvedAt?: Date;
  rejectedBy?: string;
  rejectedAt?: Date;
  notes?: string;
}

export interface IEvent {
  deviceId: string;
  eventType: EventType;
  ipAddress: string;
  macAddress: string;
  hostname?: string;
  timestamp: Date;
  details?: Record<string, any>;
}

export interface IWhitelist {
  macAddress: string;
  ipAddress?: string;
  hostname?: string;
  description?: string;
  addedBy: string;
  addedAt: Date;
}

export interface IAlert {
  eventId: string;
  channel: AlertChannel;
  recipient: string;
  message: string;
  sentAt: Date;
  success: boolean;
  error?: string;
}

export interface IScanResult {
  ipAddress: string;
  macAddress: string;
  hostname?: string;
  vendor?: string;
  timestamp: Date;
}
