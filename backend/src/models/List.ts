import mongoose, { Schema, Document } from 'mongoose';

export interface IList extends Document {
  title: string;
  boardId: string;
  order: number;
}

const ListSchema: Schema = new Schema({
  title: { type: String, required: true },
  boardId: { type: String, required: true }, // Thuộc về bảng nào
  order: { type: Number, default: 0 }        // Thứ tự sắp xếp
});

export default mongoose.model<IList>('List', ListSchema);