// --- FILE: src/server.ts ---
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import { connectDB } from './config/db';
import boardRoutes from './routes/boardRoutes';
import cardRoutes from './routes/cardRoutes';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

connectDB();

app.use('/api/boards', boardRoutes);
app.use('/api/cards', cardRoutes);

// ========================================================
// API NHANH CHO DANH SÁCH (LIST) VIẾT THẲNG VÀO SERVER
// ========================================================
const ListSchema = new mongoose.Schema({
  title: { type: String, required: true },
  boardId: { type: String, required: true },
  order: { type: Number, default: 0 }
});
// Tránh lỗi tạo lại model nếu file bị gọi nhiều lần
const List = mongoose.models.List || mongoose.model('List', ListSchema);

// Lấy danh sách theo Bảng
app.get('/api/lists/:boardId', async (req, res) => {
  try {
    const lists = await List.find({ boardId: req.params.boardId }).sort({ order: 1 });
    res.json(lists);
  } catch (e) { res.status(500).json(e); }
});

// Tạo danh sách mới
app.post('/api/lists', async (req, res) => {
  try {
    const newList = new List(req.body);
    await newList.save();
    res.status(201).json(newList);
  } catch (e) { res.status(500).json(e); }
});
// ========================================================

app.get('/', (req, res) => {
  res.send('API Trello Clone đang hoạt động cực mượt!');
});

app.listen(PORT, () => {
  console.log(`🚀 Server Backend đang chạy tại http://localhost:${PORT}`);
});