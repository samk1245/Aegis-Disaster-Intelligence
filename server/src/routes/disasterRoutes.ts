import { Router } from 'express';
import {
  getDisasters,
  getDisasterById,
  createDisaster,
  updateDisaster,
  deleteDisaster
} from '../controllers/disasterController';

const router = Router();

router.get('/', getDisasters);
router.get('/:id', getDisasterById);
router.post('/', createDisaster);
router.put('/:id', updateDisaster);
router.delete('/:id', deleteDisaster);

export default router;
