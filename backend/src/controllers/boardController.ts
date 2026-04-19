// --- FILE: src/controllers/boardController.ts ---
import { Request, Response } from 'express'; // Import kiểu dữ liệu của Express
import Board from '../models/Board'; // Lấy khuôn đúc Board

// 1. Hàm TẠO BẢNG MỚI (Copy từ app.post cũ)
export const createBoard = async (req: Request, res: Response) => {
  try {
    const { title, workspace, color } = req.body; // Lấy dữ liệu Frontend gửi
    const newBoard = new Board({ title, workspace, color }); // Bỏ vào khuôn
    const savedBoard = await newBoard.save(); // Lưu xuống DB
    
    res.status(201).json(savedBoard); // Trả về kết quả
    console.log("✅ Đã lưu bảng mới vào MongoDB:", savedBoard.title);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi lưu bảng", error });
  }
};

// 2. Hàm LẤY DANH SÁCH BẢNG (Copy từ app.get cũ)
export const getBoards = async (req: Request, res: Response) => {
  try {
    const boards = await Board.find().sort({ createdAt: -1 }); // Lấy mới nhất
    res.status(200).json(boards);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách", error });
  }
};

// 3. Hàm XÓA BẢNG
export const deleteBoard = async (req: Request, res: Response) => {
  try {
    await Board.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Đã xóa bảng thành công!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi xóa bảng", error });
  }
};

// --- Thêm vào boardController.ts ---
export const updateBoard = async (req: Request, res: Response) => {
  try {
    const updatedBoard = await Board.findByIdAndUpdate(
      req.params.id, 
      req.body, // Sẽ nhận { title: "Tên mới" }
      { returnDocument: 'after' }
    );
    res.status(200).json(updatedBoard);
  } catch (error) {
    res.status(500).json({ message: "Lỗi cập nhật bảng", error });
  }
};