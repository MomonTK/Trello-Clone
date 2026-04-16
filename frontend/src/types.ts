// --- FILE: src/types.ts ---
export interface IBoard { _id: string; title: string; color: string; }
export interface IChecklistItem { id: string; text: string; isCompleted: boolean; }
export interface IChecklist { id: string; title: string; items: IChecklistItem[]; }
export interface ICard {
  _id: string; 
  title: string; 
  listId: string; 
  hour: number | null; 
  boardId: string;
  isCompleted: boolean; 
  checklists: IChecklist[];
  description?: string; // <-- Thêm dòng này
  labelColor?: string;  // <-- Thêm dòng này
  isArchived?: boolean; // <-- CHỈ CẦN THÊM ĐÚNG DÒNG NÀY
  attachments?: IAttachment[]; // Thêm dòng này
  originalId?: string; // 👇 THÊM DÒNG NÀY ĐỂ TYPESCRIPT HẾT KÊU CA 👇
  scheduleDate?: string; // Dùng định dạng "DD/MM/YYYY"

  // Thêm vào ICard
  startDate?: string | null;
  dueDate?: string | null;
  isStartDateActive?: boolean;
  repeatMode?: string;
  reminder?: string;

  comments?: any[];

}

export interface IAttachment {
  id: string;
  type: 'file' | 'link';
  url: string;         // Chứa Link web hoặc Dữ liệu File (Base64)
  displayText: string; // Tên hiển thị của file/link
  addedAt: string;     // Ngày thêm
}