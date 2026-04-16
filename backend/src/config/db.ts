// --- FILE: src/config/db.ts ---
import mongoose from 'mongoose';

// Hàm này chuyên làm nhiệm vụ kết nối MongoDB
export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("Chưa tìm thấy MONGODB_URI trong file .env");

    // Lệnh kết nối
    await mongoose.connect(uri);
    console.log("🎉 Kết nối MongoDB (ThaiKha Cluster) thành công!");
  } catch (error) {
    console.error("❌ Lỗi kết nối MongoDB:", error);
    process.exit(1); // Nếu lỗi thì tắt server luôn để tránh chạy sai
  }
};