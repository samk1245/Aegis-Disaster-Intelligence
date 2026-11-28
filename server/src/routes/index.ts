import { Router } from 'express';
import disasterRoutes from './disasterRoutes';
import resourceRoutes from './resourceRoutes';
import alertRoutes from './alertRoutes';
import reportRoutes from './reportRoutes';
import riskRoutes from './riskRoutes';
import statsRoutes from './statsRoutes';
import telemetryRoutes from './telemetryRoutes';

const router = Router();

router.use('/disasters', disasterRoutes);
router.use('/resources', resourceRoutes);
router.use('/alerts', alertRoutes);
router.use('/reports', reportRoutes);
router.use('/risks', riskRoutes);
router.use('/stats', statsRoutes);
router.use('/telemetry', telemetryRoutes);

export default router;
