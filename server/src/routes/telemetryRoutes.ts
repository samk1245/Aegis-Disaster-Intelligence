import { Router } from 'express';
import {
  getCoordinateWeather,
  getTelemetryDiagnostics,
  triggerTelemetrySync,
} from '../controllers/telemetryController';

const router = Router();

router.get('/status', getTelemetryDiagnostics);
router.post('/sync', triggerTelemetrySync);
router.get('/weather', getCoordinateWeather);

export default router;
