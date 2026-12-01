import { Router } from 'express';
import {
  createMemory,
  deleteMemory,
  getMemories,
  updateMemory,
} from '../controllers/memoryController.js';
import { uploadMemoryImage } from '../middleware/upload.js';

const router = Router();

router.get('/', getMemories);
router.post('/', uploadMemoryImage, createMemory);
router.patch('/:id', updateMemory);
router.put('/:id', updateMemory);
router.delete('/:id', deleteMemory);

export default router;
