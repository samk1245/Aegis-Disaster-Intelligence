import { Router } from 'express';
import {
  getAlerts,
  getAlertById,
  createAlert,
  dismissAlert
} from '../controllers/alertController';

const router = Router();

router.get('/', getAlerts);
router.get('/:id', getAlertById);
router.post('/', createAlert);
router.patch('/:id/dismiss', dismissAlert);

export default router;
