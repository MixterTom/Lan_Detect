import { Request, Response } from 'express';
import Event from '../models/Event';
import logger from '../config/logger';

export const getEvents = async (req: Request, res: Response): Promise<void> => {
  try {
    const { eventType, limit = 100 } = req.query;
    const query = eventType ? { eventType } : {};
    
    const events = await Event.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit as string));
    
    res.json({ success: true, data: events });
  } catch (error) {
    logger.error('Error getting events:', error);
    res.status(500).json({ success: false, error: 'Failed to get events' });
  }
};

export const getEventById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);
    
    if (!event) {
      res.status(404).json({ success: false, error: 'Event not found' });
      return;
    }
    
    res.json({ success: true, data: event });
  } catch (error) {
    logger.error('Error getting event:', error);
    res.status(500).json({ success: false, error: 'Failed to get event' });
  }
};

export const getEventsByDevice = async (req: Request, res: Response): Promise<void> => {
  try {
    const { deviceId } = req.params;
    const events = await Event.find({ deviceId }).sort({ timestamp: -1 });
    
    res.json({ success: true, data: events });
  } catch (error) {
    logger.error('Error getting device events:', error);
    res.status(500).json({ success: false, error: 'Failed to get device events' });
  }
};
