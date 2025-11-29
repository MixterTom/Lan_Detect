import { Router } from 'express';
import * as DeviceController from '../controllers/DeviceController';
import * as EventController from '../controllers/EventController';
import * as WhitelistController from '../controllers/WhitelistController';

const router = Router();

router.get('/devices', DeviceController.getDevices);
router.get('/devices/pending', DeviceController.getPendingDevices);
router.get('/devices/:id', DeviceController.getDeviceById);
router.post('/devices/approve/:id', DeviceController.approveDevice);
router.post('/devices/reject/:id', DeviceController.rejectDevice);
router.post('/devices/scan', DeviceController.receiveScanData);

router.get('/events', EventController.getEvents);
router.get('/events/:id', EventController.getEventById);
router.get('/events/device/:deviceId', EventController.getEventsByDevice);

router.get('/whitelist', WhitelistController.getWhitelist);
router.post('/whitelist', WhitelistController.addToWhitelist);
router.delete('/whitelist/:id', WhitelistController.removeFromWhitelist);

export default router;
