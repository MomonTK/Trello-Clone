// --- FILE: src/components/Card/Card.tsx ---
import React, { useState } from 'react';
import type { ICard } from '../../types';

// =====================================================================
// 1. ĐEM 2 HÀM XỬ LÝ NGÀY THÁNG TỪ APP.TSX SANG ĐÂY ĐỂ CARD CÓ THỂ DÙNG
// =====================================================================
const getDueDateStatus = (card: ICard) => {
  if (card.isCompleted) return 'completed'; // Xanh lá
  if (!card.dueDate) return 'none';

  try {
    const [datePart, timePart] = card.dueDate.split(' ');
    const [d, m, y] = datePart.split('/');
    const [hr, min] = timePart.split(':');
    const dueDateObj = new Date(Number(y), Number(m) - 1, Number(d), Number(hr), Number(min));
    const now = new Date(); 
    
    const diffMs = dueDateObj.getTime() - now.getTime();
    if (diffMs < 0) return 'overdue'; // Đỏ (Quá hạn)
    if (diffMs <= 48 * 60 * 60 * 1000) return 'due_soon'; // Vàng (Sắp hạn)
    return 'normal'; // Xám (Bình thường)
  } catch (e) { return 'normal'; }
};

const formatDisplayDate = (card: ICard) => {
  const formatShort = (str: string) => {
    if (!str) return '';
    const [datePart] = str.split(' '); 
    const [d, m] = datePart.split('/');
    return `${parseInt(d)} thg ${parseInt(m)}`; // Rút gọn: Hiển thị ngày tháng, không cần giờ ở ngoài Card
  };
  
  let res = '';
  if (card.isStartDateActive && card.startDate) res += `${formatShort(card.startDate)} - `;
  res += formatShort(card.dueDate || '');
  return res;
};
// =====================================================================


interface CardProps {
  card: ICard;
  onDragStart: (e: React.DragEvent, cardId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDoubleClick: (card: ICard) => void;
  onToggleComplete: (card: ICard) => void;

  // 👇 BỔ SUNG 3 PROPS MỚI NÀY 👇
  onContextMenu?: (e: React.MouseEvent, card: ICard) => void;
  isInlineEditing?: boolean;
  onInlineEditSave?: (id: string, newTitle: string) => void;
}

export default function Card({ card, onDragStart, onDragEnd, onDoubleClick, onToggleComplete, onContextMenu, isInlineEditing, onInlineEditSave }: CardProps) {

// State để lưu chữ khi đang gõ nhanh
  const [tempTitle, setTempTitle] = useState(card.title);

  return (
    <div 
      draggable 
      onDragStart={(e) => onDragStart(e, card._id)} 
      onDragEnd={onDragEnd}
      onDoubleClick={() => onDoubleClick(card)} 

// 👇 BẮT SỰ KIỆN CHUỘT PHẢI Ở ĐÂY 👇
      onContextMenu={(e) => onContextMenu && onContextMenu(e, card)}

      className={`bg-[#22272b] p-2 rounded-md cursor-grab shadow-sm text-sm transition-all group border-2 border-gray-600 hover:border-white flex flex-col items-start gap-1.5 ${card.isCompleted ? 'opacity-60' : ''}`}
    >
      
      {/* 1. NHÃN MÀU */}
      {card.labelColor && (
        <div className="w-10 h-2 rounded-sm" style={{ backgroundColor: card.labelColor }}></div>
      )}

      {/* 2. CHECKBOX TRƯỢT & TIÊU ĐỀ */}
      <div className="flex items-start w-full">
        <div 
          onClick={(e) => { e.stopPropagation(); onToggleComplete(card); }} 
          className={`
            mt-[1px] flex-shrink-0 flex items-center justify-center transition-all duration-300 overflow-hidden cursor-pointer
            ${card.isCompleted 
              ? 'w-5 h-5 mr-2 opacity-100 bg-green-500 border-2 border-green-500 rounded-full shadow-sm' 
              : 'w-0 h-5 mr-0 opacity-0 group-hover:w-5 group-hover:mr-2 group-hover:opacity-100 border-2 border-gray-300 hover:border-gray-100 hover:bg-gray-600 rounded-full' 
            }
          `}
        >
          {card.isCompleted && <span className="text-[#1d2125] font-black text-[12px] leading-none mb-0.5">✔</span>}
        </div>
        
        {/* 👇 LOGIC BIẾN HÌNH TIÊU ĐỀ THÀNH TEXTBOX 👇 */}
        {isInlineEditing ? (
          <textarea
            autoFocus
            value={tempTitle}
            onChange={e => setTempTitle(e.target.value)}
            onBlur={() => onInlineEditSave && onInlineEditSave(card._id, tempTitle)}
            onKeyDown={e => { 
              if (e.key === 'Enter' && !e.shiftKey) { 
                e.preventDefault(); 
                onInlineEditSave && onInlineEditSave(card._id, tempTitle); 
              } 
            }}
            className="w-full bg-[#323940] text-white p-1 ml-1 outline-none border border-blue-500 rounded resize-none shadow-inner"
            rows={2}
            onClick={e => e.stopPropagation()} // Chặn click lan ra ngoài
            onMouseDown={e => e.stopPropagation()}
          />
        ) : (
          <span className={`transition-all duration-300 leading-snug mt-0.5 ml-1 ${card.isCompleted ? 'text-gray-400 line-through' : 'text-gray-200'}`}>
            {card.title}
          </span>
        )}
      </div>

      {/* 3. KHU VỰC ICON (Ngày, Mô tả, Đính kèm, Comment, Checklist) */}
      <div className="flex flex-wrap items-center gap-2 mt-1">
        
        {/* Badge Ngày hết hạn */}
        {card.dueDate && (
          <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-bold transition ${
            card.isCompleted ? 'bg-green-600 text-white' : 
            getDueDateStatus(card) === 'overdue' ? 'bg-red-500 hover:bg-red-600 text-white' : 
            getDueDateStatus(card) === 'due_soon' ? 'bg-yellow-600 hover:bg-yellow-700 text-white' : 
            'text-gray-400 hover:bg-gray-700 bg-transparent'
          }`}>
            <span className="text-[10px]">🕒</span>
            <span>{formatDisplayDate(card)}</span>
          </div>
        )}

        {/* Icon Mô tả */}
        {card.description && (
          <div className="text-gray-400 flex items-center" title="Thẻ này có mô tả">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </div>
        )}

        {/* Icon Đính kèm */}
        {card.attachments && card.attachments.length > 0 && (
          <div className="text-gray-400 flex items-center gap-1 text-xs font-bold">
            <span className="text-[10px]">📎</span> {card.attachments.length}
          </div>
        )}

        {/* 👇 THÊM MỚI: HIỂN THỊ CHECKLIST 👇 */}
        {(() => {
          // Tính toán tổng số item và số item đã xong
          let totalItems = 0;
          let completedItems = 0;
          if (card.checklists) {
            card.checklists.forEach(list => {
              totalItems += list.items.length;
              completedItems += list.items.filter(i => i.isCompleted).length;
            });
          }
          
          // Chỉ hiển thị nếu có ít nhất 1 mục checklist
          if (totalItems === 0) return null;
          
          const isAllDone = totalItems === completedItems;
          
          return (
            <div className={`flex items-center gap-1 text-xs font-bold transition px-1.5 py-0.5 rounded ${isAllDone ? 'bg-green-600 text-white' : 'text-gray-400'}`}>
              <span className="text-[10px]">☑</span> 
              <span>{completedItems}/{totalItems}</span>
            </div>
          );
        })()}

      </div>

    </div>
  );
}