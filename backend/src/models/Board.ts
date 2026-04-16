import mongoose, { Schema, Document } from 'mongoose';

export interface IBoard extends Document {
  title: string;
  workspace: string;
  color: string; // <-- Thêm dòng này
  createdAt: Date;
}

const BoardSchema: Schema = new Schema({
  title: { type: String, required: true },
  workspace: { type: String, default: 'Trello Không gian làm việc' },
  color: { type: String, default: '#0079bf' }, // <-- Thêm dòng này (Mặc định là màu xanh Trello)
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IBoard>('Board', BoardSchema);