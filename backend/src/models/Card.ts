import mongoose, { Schema, Document } from 'mongoose';

export interface ICard extends Document {
  title: string;
  listId: string;
  hour: number | null;
  boardId: string;
  isCompleted: boolean; // Trạng thái thẻ lớn
  checklists: any[];    // Chứa các danh sách việc cần làm nhỏ
  description: string;
  labelColor: string;
  isArchived: boolean;

}

const CardSchema: Schema = new Schema({
  title: { type: String, required: true },
  listId: { type: String, required: true },
  hour: { type: Number, default: null },
  boardId: { type: String, required: true },
  isCompleted: { type: Boolean, default: false },
  checklists: { type: Array, default: [] },
  description: { type: String, default: '' },
  labelColor: { type: String, default: '' },
  isArchived: { type: Boolean, default: false },

  // 👇 THÊM ĐOẠN NÀY VÀO 👇
  attachments: [{
    id: String,
    type: { type: String, enum: ['file', 'link'] },
    url: String,
    displayText: String,
    addedAt: String
  }],

  startDate: { type: String, default: null },
  dueDate: { type: String, default: null },
  isStartDateActive: { type: Boolean, default: false },
  repeatMode: { type: String, default: 'none' }, // none, daily, weekdays, weekly
  reminder: { type: String, default: '1_day' },
  originalId: { type: String, default: null },
  scheduleDate: { type: String, default: null },

});

export default mongoose.model<ICard>('Card', CardSchema);