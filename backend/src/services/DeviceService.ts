import Device from '../models/Device';
import Event from '../models/Event';
import Whitelist from '../models/Whitelist';
import { DeviceStatus, EventType, IScanResult } from '../types';
import logger from '../config/logger';
import AlertService from './AlertService';

class DeviceService {
  async processScannedDevice(scanResult: IScanResult): Promise<void> {
    try {
      const { ipAddress, macAddress, hostname, vendor } = scanResult;

      const existingDevice = await Device.findOne({ macAddress });

      if (existingDevice) {
        existingDevice.lastSeen = new Date();
        existingDevice.ipAddress = ipAddress;
        if (hostname) existingDevice.hostname = hostname;
        if (vendor) existingDevice.vendor = vendor;
        await existingDevice.save();

        await Event.create({
          deviceId: existingDevice._id.toString(),
          eventType: EventType.DEVICE_ONLINE,
          ipAddress,
          macAddress,
          hostname,
          timestamp: new Date(),
        });

        logger.debug(`Updated existing device: ${macAddress}`);
        return;
      }

      const isWhitelisted = await Whitelist.findOne({ macAddress });

      const newDevice = await Device.create({
        ipAddress,
        macAddress,
        hostname,
        vendor,
        status: isWhitelisted ? DeviceStatus.APPROVED : DeviceStatus.PENDING,
        firstSeen: new Date(),
        lastSeen: new Date(),
      });

      const event = await Event.create({
        deviceId: newDevice._id.toString(),
        eventType: isWhitelisted
          ? EventType.DEVICE_APPROVED
          : EventType.UNAUTHORIZED_ACCESS,
        ipAddress,
        macAddress,
        hostname,
        timestamp: new Date(),
        details: {
          vendor,
          autoApproved: !!isWhitelisted,
        },
      });

      if (!isWhitelisted) {
        logger.warn(`Unauthorized device detected: ${macAddress} (${ipAddress})`);
        await AlertService.sendUnauthorizedDeviceAlert(
          event._id.toString(),
          ipAddress,
          macAddress,
          hostname
        );
      } else {
        logger.info(`Whitelisted device detected: ${macAddress} (${ipAddress})`);
      }
    } catch (error) {
      logger.error('Error processing scanned device:', error);
      throw error;
    }
  }

  async approveDevice(deviceId: string, approvedBy: string): Promise<void> {
    const device = await Device.findById(deviceId);
    if (!device) {
      throw new Error('Device not found');
    }

    device.status = DeviceStatus.APPROVED;
    device.approvedBy = approvedBy;
    device.approvedAt = new Date();
    await device.save();

    await Whitelist.create({
      macAddress: device.macAddress,
      ipAddress: device.ipAddress,
      hostname: device.hostname,
      description: `Auto-added from device approval`,
      addedBy: approvedBy,
      addedAt: new Date(),
    });

    await Event.create({
      deviceId: device._id.toString(),
      eventType: EventType.DEVICE_APPROVED,
      ipAddress: device.ipAddress,
      macAddress: device.macAddress,
      hostname: device.hostname,
      timestamp: new Date(),
      details: { approvedBy },
    });

    logger.info(`Device approved: ${device.macAddress} by ${approvedBy}`);
  }

  async rejectDevice(deviceId: string, rejectedBy: string): Promise<void> {
    const device = await Device.findById(deviceId);
    if (!device) {
      throw new Error('Device not found');
    }

    device.status = DeviceStatus.REJECTED;
    device.rejectedBy = rejectedBy;
    device.rejectedAt = new Date();
    await device.save();

    await Event.create({
      deviceId: device._id.toString(),
      eventType: EventType.DEVICE_REJECTED,
      ipAddress: device.ipAddress,
      macAddress: device.macAddress,
      hostname: device.hostname,
      timestamp: new Date(),
      details: { rejectedBy },
    });

    logger.info(`Device rejected: ${device.macAddress} by ${rejectedBy}`);
  }

  async getDevices(status?: DeviceStatus) {
    const query = status ? { status } : {};
    return await Device.find(query).sort({ lastSeen: -1 });
  }

  async getDeviceById(deviceId: string) {
    return await Device.findById(deviceId);
  }

  async getPendingDevices() {
    return await Device.find({ status: DeviceStatus.PENDING }).sort({ firstSeen: -1 });
  }
}

export default new DeviceService();
