import { Router } from 'express';
import {
  getRiskMetrics,
  getRiskAnalysis,
  createRiskMetric
} from '../controllers/riskController';

const router = Router();

router.get('/', getRiskMetrics);
router.get('/analysis', getRiskAnalysis);
router.post('/', createRiskMetric);

export default router;
