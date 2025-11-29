import { Request, Response } from 'express';
import Whitelist from '../models/Whitelist';
import logger from '../config/logger';

export const getWhitelist = async (req: Request, res: Response): Promise<void> => {
  try {
    const whitelist = await Whitelist.find().sort({ addedAt: -1 });
    res.json({ success: true, data: whitelist });
  } catch (error) {
    logger.error('Error getting whitelist:', error);
    res.status(500).json({ success: false, error: 'Failed to get whitelist' });
  }
};

export const addToWhitelist = async (req: Request, res: Response): Promise<void> => {
  try {
    const { macAddress, ipAddress, hostname, description, addedBy } = req.body;
    
    if (!macAddress || !addedBy) {
      res.status(400).json({ 
        success: false, 
        error: 'macAddress and addedBy are required' 
      });
      return;
    }
    
    const existing = await Whitelist.findOne({ macAddress: macAddress.toUpperCase() });
    if (existing) {
      res.status(409).json({ 
        success: false, 
        error: 'MAC address already in whitelist' 
      });
      return;
    }
    
    const entry = await Whitelist.create({
      macAddress: macAddress.toUpperCase(),
      ipAddress,
      hostname,
      description,
      addedBy,
      addedAt: new Date(),
    });
    
    res.status(201).json({ success: true, data: entry });
  } catch (error) {
    logger.error('Error adding to whitelist:', error);
    res.status(500).json({ success: false, error: 'Failed to add to whitelist' });
  }
};

export const removeFromWhitelist = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const entry = await Whitelist.findByIdAndDelete(id);
    if (!entry) {
      res.status(404).json({ success: false, error: 'Whitelist entry not found' });
      return;
    }
    
    res.json({ success: true, message: 'Removed from whitelist' });
  } catch (error) {
    logger.error('Error removing from whitelist:', error);
    res.status(500).json({ success: false, error: 'Failed to remove from whitelist' });
  }
};
