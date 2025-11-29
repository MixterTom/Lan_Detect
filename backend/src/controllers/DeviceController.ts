import { Request, Response } from 'express';
import DeviceService from '../services/DeviceService';
import { DeviceStatus } from '../types';
import logger from '../config/logger';

export const getDevices = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.query;
    const devices = await DeviceService.getDevices(status as DeviceStatus);
    res.json({ success: true, data: devices });
  } catch (error) {
    logger.error('Error getting devices:', error);
    res.status(500).json({ success: false, error: 'Failed to get devices' });
  }
};

export const getDeviceById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const device = await DeviceService.getDeviceById(id);
    
    if (!device) {
      res.status(404).json({ success: false, error: 'Device not found' });
      return;
    }
    
    res.json({ success: true, data: device });
  } catch (error) {
    logger.error('Error getting device:', error);
    res.status(500).json({ success: false, error: 'Failed to get device' });
  }
};

export const getPendingDevices = async (req: Request, res: Response): Promise<void> => {
  try {
    const devices = await DeviceService.getPendingDevices();
    res.json({ success: true, data: devices });
  } catch (error) {
    logger.error('Error getting pending devices:', error);
    res.status(500).json({ success: false, error: 'Failed to get pending devices' });
  }
};

export const approveDevice = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { approvedBy } = req.body;
    
    if (!approvedBy) {
      res.status(400).json({ success: false, error: 'approvedBy is required' });
      return;
    }
    
    await DeviceService.approveDevice(id, approvedBy);
    res.json({ success: true, message: 'Device approved successfully' });
  } catch (error) {
    logger.error('Error approving device:', error);
    res.status(500).json({ success: false, error: 'Failed to approve device' });
  }
};

export const rejectDevice = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { rejectedBy } = req.body;
    
    if (!rejectedBy) {
      res.status(400).json({ success: false, error: 'rejectedBy is required' });
      return;
    }
    
    await DeviceService.rejectDevice(id, rejectedBy);
    res.json({ success: true, message: 'Device rejected successfully' });
  } catch (error) {
    logger.error('Error rejecting device:', error);
    res.status(500).json({ success: false, error: 'Failed to reject device' });
  }
};

export const receiveScanData = async (req: Request, res: Response): Promise<void> => {
  try {
    const { devices } = req.body;
    
    if (!Array.isArray(devices)) {
      res.status(400).json({ success: false, error: 'devices must be an array' });
      return;
    }
    
    const promises = devices.map(device => DeviceService.processScannedDevice(device));
    await Promise.allSettled(promises);
    
    res.json({ success: true, message: `Processed ${devices.length} devices` });
  } catch (error) {
    logger.error('Error receiving scan data:', error);
    res.status(500).json({ success: false, error: 'Failed to process scan data' });
  }
};
