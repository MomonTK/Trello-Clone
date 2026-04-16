// --- FILE: src/routes/cardRoutes.ts ---
import express from 'express';
import { getListsByBoard, createList } from '../controllers/listController';

const router = express.Router();

router.get('/:boardId', getListsByBoard);
router.post('/', createList);

export default router;