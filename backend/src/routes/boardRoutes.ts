// --- FILE: src/routes/boardRoutes.ts ---
import express from 'express';
import { createBoard, getBoards, deleteBoard, updateBoard } from '../controllers/boardController'; // Nhập các hàm xử lý

const router = express.Router(); // Tạo một cái trạm trung chuyển

// Nếu Frontend gọi GET /, chạy hàm getBoards
router.get('/', getBoards);

// Nếu Frontend gọi POST /, chạy hàm createBoard
router.post('/', createBoard);

router.delete('/:id', deleteBoard);

// Thêm import updateBoard và dòng này:
router.put('/:id', updateBoard);

export default router; // Xuất trạm trung chuyển này ra