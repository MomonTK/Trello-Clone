// --- FILE: src/controllers/cardController.ts ---
import { Request, Response } from 'express';
import Card from '../models/Card';

// 1. Hàm LẤY DANH SÁCH THẺ (Inbox toàn cầu)
export const getCards = async (req: Request, res: Response) => {
  try {
    const cards = await Card.find({
      $or: [
        { boardId: req.params.boardId }, 
        { listId: 'inbox' }              
      ]
    });
    res.status(200).json(cards);
  } catch (error) {
    res.status(500).json({ message: "Lỗi lấy danh sách thẻ", error });
  }
};

// 2. Hàm TẠO THẺ MỚI
export const createCard = async (req: Request, res: Response) => {
  try {
    const { title, listId, boardId } = req.body;
    const newCard = new Card({ title, listId, boardId, hour: null });
    const savedCard = await newCard.save();
    res.status(201).json(savedCard);
  } catch (error) {
    res.status(500).json({ message: "Lỗi tạo thẻ", error });
  }
};

// 3. Hàm CẬP NHẬT THẺ (Kéo thả, Checkbox...)
export const updateCard = async (req: Request, res: Response) => {
  try {
    const updatedCard = await Card.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(updatedCard);
  } catch (error) {
    res.status(500).json({ message: "Lỗi cập nhật thẻ", error });
  }
};

// 4. Hàm XÓA THẺ
export const deleteCard = async (req: Request, res: Response) => {
  try {
    await Card.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Đã xóa thẻ thành công!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi xóa thẻ", error });
  }
};