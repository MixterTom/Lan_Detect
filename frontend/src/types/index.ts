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

export interface Device {
  _id: string;
  ipAddress: string;
  macAddress: string;
  hostname?: string;
  vendor?: string;
  status: DeviceStatus;
  firstSeen: string;
  lastSeen: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  notes?: string;
}

export interface Event {
  _id: string;
  deviceId: string;
  eventType: EventType;
  ipAddress: string;
  macAddress: string;
  hostname?: string;
  timestamp: string;
  details?: Record<string, any>;
}

export interface WhitelistEntry {
  _id: string;
  macAddress: string;
  ipAddress?: string;
  hostname?: string;
  description?: string;
  addedBy: string;
  addedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
