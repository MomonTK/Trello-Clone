// --- FILE: src/routes/cardRoutes.ts ---
import express from 'express';
import { getCards, createCard, updateCard, deleteCard } from '../controllers/cardController';

const router = express.Router();

router.get('/:boardId', getCards); // Lấy danh sách thẻ theo Bảng
router.post('/', createCard);      // Tạo thẻ
router.put('/:id', updateCard);    // Cập nhật thẻ theo ID
router.delete('/:id', deleteCard); // Xóa thẻ theo ID

export default router;