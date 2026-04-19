import React, { useState, useEffect, useRef } from 'react';
// 1. ĐÃ THÊM CHỮ "type" ĐỂ HẾT BÁO LỖI ĐỎ
import type { IBoard, ICard, IChecklist, IAttachment } from './types'; 

// 2. ĐÃ TRỎ ĐÚNG ĐƯỜNG DẪN VÀO THƯ MỤC Card BẠN VỪA TẠO
import Card from './components/Card/Card'; 

const BACKGROUND_COLORS = ['#0079bf', '#d29034', '#519839', '#b04632', '#89609e', '#cd5a91'];


export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'board'>('home');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [boards, setBoards] = useState<IBoard[]>([]);
  const [activeBoard, setActiveBoard] = useState<IBoard | null>(null);
  const [boardName, setBoardName] = useState('');
  const [selectedColor, setSelectedColor] = useState(BACKGROUND_COLORS[0]);

  const [cards, setCards] = useState<ICard[]>([]);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [draggedBoardId, setDraggedBoardId] = useState<string | null>(null);
  const [newCardTitle, setNewCardTitle] = useState('');

  const [customLists, setCustomLists] = useState<{id: string, title: string, isCollapsed?: boolean, color?: string}[]>([{ id: 'today', title: 'Hôm nay' }]);
  // Thêm dòng này: Quản lý việc đóng/mở cái Menu 3 chấm
  const [activeListMenu, setActiveListMenu] = useState<string | null>(null);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [editingListId, setEditingListId] = useState<string | null>(null);

  const [selectedCard, setSelectedCard] = useState<ICard | null>(null);
  const [showChecklistPopover, setShowChecklistPopover] = useState(false);
  const [newChecklistTitle, setNewChecklistTitle] = useState('Việc cần làm');
  
  const [isEditingCardTitle, setIsEditingCardTitle] = useState(false);
  const [tempCardTitle, setTempCardTitle] = useState('');
  const [showLabelPopover, setShowLabelPopover] = useState(false);

  // State quản lý việc sửa tên bảng
  const [isEditingBoardTitle, setIsEditingBoardTitle] = useState(false);
  const [tempBoardTitle, setTempBoardTitle] = useState('');

  // 1. Thêm 2 State này để quản lý việc Thêm thẻ vào từng List
  const [addingCardListId, setAddingCardListId] = useState<string | null>(null);
  const [tempNewCardTitle, setTempNewCardTitle] = useState('');

  // --- STATE QUẢN LÝ KÉO-THẢ ĐỂ CUỘN NGANG ---
  const [isMouseDown, setIsMouseDown] = useState(false); // Trạng thái nhấn chuột
  const [startX, setStartX] = useState(0);              // Vị trí chuột ban đầu (trục X)
  const [scrollLeft, setScrollLeft] = useState(0);      // Vị trí cuộn ban đầu của khung

  // --- STATE CHO TÍNH NĂNG ĐÍNH KÈM ---
  const [showAttachmentPopover, setShowAttachmentPopover] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  
  const [activeAttachMenuId, setActiveAttachMenuId] = useState<string | null>(null);
  const [editingAttachId, setEditingAttachId] = useState<string | null>(null);
  const [editAttachText, setEditAttachText] = useState('');

  // --- STATE CHO CHỨC NĂNG NGÀY THÁNG ---
  const [showDatePopover, setShowDatePopover] = useState(false);
  const [isStartDateActive, setIsStartDateActive] = useState(false);
  
  // Dùng chuỗi string DD/MM/YYYY và HH:mm cho dễ kiểm soát Textbox
  const [startDateStr, setStartDateStr] = useState('');
  const [dueDateStr, setDueDateStr] = useState('');
  const [startTimeStr, setStartTimeStr] = useState('00:00');
  const [dueTimeStr, setDueTimeStr] = useState('00:00');
  
  const [repeatMode, setRepeatMode] = useState('none');
  const [reminder, setReminder] = useState('1_day');

  // --- STATE CHO MENU CHUỘT PHẢI & QUICK EDIT ---
  const [contextMenu, setContextMenu] = useState<{ card: ICard, x: number, y: number, mode: 'main' | 'label' | 'move' } | null>(null);
  const [inlineEditCardId, setInlineEditCardId] = useState<string | null>(null);

  // --- STATE CHO MENU DI CHUYỂN THẺ ---  
  const [moveToInbox, setMoveToInbox] = useState(false);
  const [moveDestBoard, setMoveDestBoard] = useState(activeBoard?._id || '');
  const [moveDestList, setMoveDestList] = useState('');

  // --- STATE CHO SAO CHÉP DANH SÁCH ---
  // Lưu ID của danh sách đang muốn copy (nếu có)
  const [isCopyingListId, setIsCopyingListId] = useState<string | null>(null);
  
  // State quản lý Form Copy
  const [copyListDestBoard, setCopyListDestBoard] = useState(activeBoard?._id || '');
  const [copyListTitle, setCopyListTitle] = useState('');

  // --- STATE CHO LỊCH TRÌNH (TIMELINE) ---
  const [timelineDate, setTimelineDate] = useState(new Date());
  
  // 👇 THÊM 3 STATE NÀY CHO MENU DẠNG XEM 👇
  const [timelineView, setTimelineView] = useState<'day' | 'week'>('day');
  const [showTimelineMenu, setShowTimelineMenu] = useState(false);
  const [showWeekends, setShowWeekends] = useState(true); // Công tắc bật/tắt Thứ 7, CN

  // --- STATE QUẢN LÝ DẠNG XEM (VIEWS) ---
  const [boardView, setBoardView] = useState<'kanban' | 'table' | 'calendar' | 'timeline' | 'dashboard'>('kanban');

  // --- STATE CHO DẠNG BẢNG (TABLE VIEW) ---
  const [showTableAddMenu, setShowTableAddMenu] = useState(false); // Menu chọn Thẻ / Danh sách
  const [showTableAddCardModal, setShowTableAddCardModal] = useState(false);
  const [showTableAddListModal, setShowTableAddListModal] = useState(false);
  
  const [tableNewCardTitle, setTableNewCardTitle] = useState('');
  const [tableNewCardListId, setTableNewCardListId] = useState('');
  const [tableNewListTitle, setTableNewListTitle] = useState('');

  // --- STATE VÀ LOGIC CHO DẠNG LỊCH (CALENDAR VIEW) ---
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());
  const [calendarMode, setCalendarMode] = useState<'month' | 'week'>('month');

  // --- STATE VÀ LOGIC CHO DẠNG BẢNG LỊCH TRÌNH (TIMELINE BOARD VIEW) ---
  const [boardTimelineDate, setBoardTimelineDate] = useState(new Date());
  const [boardTimelineMode, setBoardTimelineMode] = useState<'week' | 'month'>('week');
  const [boardTimelineGroup, setBoardTimelineGroup] = useState<'list' | 'label'>('list');
  
  // State quản lý Menu Popover cho các Thẻ "Chưa lên lịch"
  const [unscheduledMenu, setUnscheduledMenu] = useState<{ groupId: string, x: number, y: number } | null>(null);

  const boardContentRef = useRef<HTMLDivElement>(null);

  // Lắng nghe click ngoài để đóng Menu và Textbox
  useEffect(() => {
    const closeAll = () => {
      setContextMenu(null);
      setInlineEditCardId(null);
    };
    document.addEventListener('click', closeAll);
    return () => document.removeEventListener('click', closeAll);
  }, []);

  // --- CÁC HÀM API VÀ LOGIC ---
// Hàm sinh mốc thời gian cho Trục ngang (Cột)
  const getBoardTimelineDates = () => {
    if (boardTimelineMode === 'week') {
      return getWeekDates(boardTimelineDate); // Tái sử dụng hàm getWeekDates đã viết
    } else {
      // Dạng tháng: Trả về từ ngày 1 đến ngày cuối của tháng
      const year = boardTimelineDate.getFullYear();
      const month = boardTimelineDate.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      return Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1));
    }
  };

  // Hàm sinh dữ liệu cho Trục dọc (Hàng)
  const getTimelineGroups = () => {
    if (boardTimelineGroup === 'list') {
      return [{ id: 'inbox', title: 'Hộp thư đến' }, ...customLists];
    } else {
      return [
        { id: '#216e4e', title: 'Nhãn Xanh lá', color: '#216e4e' },
        { id: '#7f5f01', title: 'Nhãn Vàng', color: '#7f5f01' },
        { id: '#a54800', title: 'Nhãn Cam', color: '#a54800' },
        { id: '#ae2e24', title: 'Nhãn Đỏ', color: '#ae2e24' },
        { id: '#5e4db2', title: 'Nhãn Tím', color: '#5e4db2' },
        { id: '#0055cc', title: 'Nhãn Xanh dương', color: '#0055cc' },
        { id: 'none', title: 'Không có Nhãn' }
      ];
    }
  };

// Hàm xử lý khi thả thẻ vào Dạng Lịch
  const handleCalendarDrop = (e: React.DragEvent, targetDate: Date) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('cardId');
    if (!cardId) return;

    const targetDateStr = getFormattedDate(targetDate);
    const draggedCard = cards.find(c => c._id === cardId);
    if (!draggedCard) return;

    // Lấy cái Giờ cũ của thẻ (nếu có), không có thì mặc định là 12:00
    const oldTime = draggedCard.dueDate ? draggedCard.dueDate.split(' ')[1] : '12:00';
    const newDueDate = `${targetDateStr} ${oldTime}`;

    // Dùng hàm cập nhật đa năng để đồng bộ tất cả mọi nơi
    updateSpecificCard(cardId, 'dueDate', newDueDate);
  };

// Hàm sinh ra 35 hoặc 42 ô ngày cho Dạng Tháng
  const getMonthGrid = (baseDate: Date) => {
    const year = baseDate.getFullYear();
    const month = baseDate.getMonth();
    
    // Ngày đầu tiên của tháng là thứ mấy? (0: CN, 1: T2,...)
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    // Quy đổi để Thứ 2 là đầu tuần (0: T2, 6: CN)
    let startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1; 

    const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const grid = [];
    // 1. Điền các ngày của tháng trước (phần bị lùi lại)
    for (let i = startOffset - 1; i >= 0; i--) {
      grid.push(new Date(year, month - 1, daysInPrevMonth - i));
    }
    // 2. Điền các ngày của tháng này
    for (let i = 1; i <= daysInCurrentMonth; i++) {
      grid.push(new Date(year, month, i));
    }
    // 3. Điền các ngày của tháng sau cho chẵn 35 hoặc 42 ô
    const totalCells = grid.length > 35 ? 42 : 35;
    const fillCount = totalCells - grid.length;
    for (let i = 1; i <= fillCount; i++) {
      grid.push(new Date(year, month + 1, i));
    }
    return grid;
  };

  // Các hàm điều hướng nút < > cho Lịch
  const handleCalendarPrev = () => {
    setCalendarViewDate(prev => {
      if (calendarMode === 'month') return new Date(prev.getFullYear(), prev.getMonth() - 1, 1);
      return new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 7);
    });
  };
  const handleCalendarNext = () => {
    setCalendarViewDate(prev => {
      if (calendarMode === 'month') return new Date(prev.getFullYear(), prev.getMonth() + 1, 1);
      return new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 7);
    });
  };
  const handleCalendarToday = () => setCalendarViewDate(new Date());

  // Hàm nhặt thẻ theo ngày (Dựa vào dueDate)
  const getCardsForDate = (dateObj: Date) => {
    const dateStr = getFormattedDate(dateObj); // Dùng hàm getFormattedDate có sẵn của bạn
    // Lấy thẻ có dueDate chứa ngày đó (cắt bỏ phần giờ)
    return cards.filter(c => !c.isArchived && c.dueDate && c.dueDate.startsWith(dateStr));
  };

// Hàm xử lý Kéo thả trên Ma trận Lịch trình 2D
  const handleBoardTimelineDrop = (e: React.DragEvent, targetDate: Date, targetGroupId: string) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('cardId');
    if (!cardId) return;

    const targetDateStr = getFormattedDate(targetDate);
    const draggedCard = cards.find(c => c._id === cardId);
    if (!draggedCard) return;

    // 1. Cập nhật Ngày (Trục X)
    const oldTime = draggedCard.dueDate ? draggedCard.dueDate.split(' ')[1] : '12:00';
    const newDueDate = `${targetDateStr} ${oldTime}`;
    updateSpecificCard(cardId, 'dueDate', newDueDate);

    // 2. Cập nhật Nhóm (Trục Y)
    if (boardTimelineGroup === 'list' && draggedCard.listId !== targetGroupId) {
      updateSpecificCard(cardId, 'listId', targetGroupId);
    } else if (boardTimelineGroup === 'label') {
      const newLabel = targetGroupId === 'none' ? '' : targetGroupId;
      if (draggedCard.labelColor !== newLabel) {
         updateSpecificCard(cardId, 'labelColor', newLabel);
      }
    }
  };

const handleTableAddCard = async () => {
    if (!tableNewCardTitle.trim() || !tableNewCardListId || !activeBoard) return;
    
    // Tạo gói dữ liệu cơ bản
    const newCardData: any = { 
      title: tableNewCardTitle, 
      listId: tableNewCardListId, 
      boardId: activeBoard._id 
    };

    // 👇 NẾU ĐANG Ở DẠNG LỊCH -> Tự động tính ngày mai và gán vào dueDate 👇
    if (boardView === 'calendar' || boardView === 'timeline') {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1); // Cộng 1 ngày
      newCardData.dueDate = `${getFormattedDate(tomorrow)} 12:00`; // Mặc định 12h trưa
    }

    try {
      const res = await fetch('http://localhost:5000/api/cards', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCardData)
      });
      if (res.ok) {
        const savedCard = await res.json();
        
        // 👇 ÉP NGÀY VÀO THẺ TRẢ VỀ (Phòng khi Backend lười không lưu lúc POST) 👇
        const finalCard = { ...savedCard, dueDate: newCardData.dueDate }; 
        
        setCards([...cards, finalCard]);
        setTableNewCardTitle('');
        setShowTableAddCardModal(false);
      }
    } catch (error) { console.error(error); }
  };

  // Hàm tạo danh sách mới từ Dạng Bảng (Đưa lên đầu)
  const handleTableAddList = async () => {
    if (!tableNewListTitle.trim() || !activeBoard) return;
    try {
      const res = await fetch('http://localhost:5000/api/lists', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        // Đặt order = -1 hoặc logic tương tự Backend của bạn để nó đứng đầu
        body: JSON.stringify({ title: tableNewListTitle, boardId: activeBoard._id, order: 0 }) 
      });
      if (res.ok) {
        const savedList = await res.json();
        // Nhét vào ĐẦU mảng thay vì cuối mảng
        setCustomLists([{ id: savedList._id, title: savedList.title }, ...customLists]);
        setTableNewListTitle('');
        setShowTableAddListModal(false);
      }
    } catch (e) { console.error(e); }
  };

// Hàm ép kiểu ngày Date() sang chuỗi "DD/MM/YYYY" để lưu vào Database
  const getFormattedDate = (dateObj: Date) => {
    return `${String(dateObj.getDate()).padStart(2, '0')}/${String(dateObj.getMonth() + 1).padStart(2, '0')}/${dateObj.getFullYear()}`;
  };

  // 👇 THÊM HÀM NÀY ĐỂ TÍNH RA 7 NGÀY TRONG TUẦN 👇
  const getWeekDates = (baseDate: Date) => {
    const currentDay = baseDate.getDay(); // 0 là CN, 1 là T2...
    const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay; // Lùi về Thứ 2
    
    const monday = new Date(baseDate);
    monday.setDate(baseDate.getDate() + distanceToMonday);

    const dates = [];
    const numDays = showWeekends ? 7 : 5; // Nếu tắt cuối tuần thì chỉ in 5 ngày
    for (let i = 0; i < numDays; i++) {
      const nextDate = new Date(monday);
      nextDate.setDate(monday.getDate() + i);
      dates.push(nextDate);
    }
    return dates;
  };

// --- CÁC HÀM ĐIỀU HƯỚNG LỊCH TRÌNH (TỰ ĐỘNG NHẢY THEO DẠNG XEM) ---
  const handleTimelinePrevDay = () => {
    setTimelineDate(prevDate => {
      // Nếu đang xem Tuần thì lùi 7 ngày, nếu xem Ngày thì lùi 1 ngày
      const jump = timelineView === 'week' ? 7 : 1;
      return new Date(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate() - jump);
    });
  };

  const handleTimelineNextDay = () => {
    setTimelineDate(prevDate => {
      // Nếu đang xem Tuần thì tiến 7 ngày, nếu xem Ngày thì tiến 1 ngày
      const jump = timelineView === 'week' ? 7 : 1;
      return new Date(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate() + jump);
    });
  };

  const handleTimelineToday = () => {
    setTimelineDate(new Date());
  };

// 1. CHỈ MỞ THẺ THẬT
  const handleOpenCardDetails = (clickedCard: ICard) => {
    const rootId = clickedCard.originalId || clickedCard._id;
    const rootCard = cards.find(c => c._id === rootId);
    if (rootCard) {
      setSelectedCard(rootCard); // Luôn luôn mở thẻ gốc
    }
  };

// Bắt đầu nắm kéo cái Danh sách
  const handleListDragStart = (e: React.DragEvent, listId: string) => {
    e.dataTransfer.setData('listId', listId); // Dán nhãn "Đây là List"
  };

  // Hàm Drop tổng hợp (Phân loại xem đang thả Card hay thả List)
  const handleCombinedDrop = (e: React.DragEvent, targetListId: string) => {
    const draggedCardId = e.dataTransfer.getData('cardId');
    const draggedListId = e.dataTransfer.getData('listId');

    // NẾU LÀ THẢ THẺ (CARD) -> Chạy hàm cũ
    if (draggedCardId) {
       handleDrop(e, targetListId); 
    } 
    // NẾU LÀ THẢ DANH SÁCH (LIST) -> Đổi chỗ 2 danh sách
    else if (draggedListId && draggedListId !== targetListId) {
       const sourceIndex = customLists.findIndex(l => l.id === draggedListId);
       const targetIndex = customLists.findIndex(l => l.id === targetListId);
       
       const newLists = [...customLists];
       const [removedList] = newLists.splice(sourceIndex, 1); // Rút List đang kéo ra
       newLists.splice(targetIndex, 0, removedList); // Chèn vào vị trí mới
       
       setCustomLists(newLists);
       // (Nhớ thêm API cập nhật thứ tự List lên DB nếu bạn có làm Backend phần này)
    }
  };

// --- HÀM XỬ LÝ SAO CHÉP DANH SÁCH (ĐÃ FIX LỖI MẤT DATA) ---
  const handleCopyList = async (sourceListId: string) => {
    const sourceList = customLists.find(l => l.id === sourceListId);
    if (!sourceList) return;

    const newListId = `list_${Date.now()}`;
    const newTitle = copyListTitle.trim() || `${sourceList.title} (Bản sao)`;

    if (copyListDestBoard === activeBoard?._id) {
      // 1. Lưu List mới vào màn hình
      setCustomLists([...customLists, { id: newListId, title: newTitle }]);
      
      // 2. Lấy các thẻ của List cũ
      const cardsToCopy = cards.filter(c => c.listId === sourceListId && !c.isArchived);
      
      // 3. Vòng lặp gửi từng thẻ lên Database để lưu vĩnh viễn
      for (const card of cardsToCopy) {
        try {
          const res = await fetch('http://localhost:5000/api/cards', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: card.title,
              listId: newListId, // Gán vào ID của danh sách mới tạo
              boardId: activeBoard._id,
              description: card.description,
              labelColor: card.labelColor,
              attachments: card.attachments,
              checklists: card.checklists
            })
          });
          if (res.ok) {
            const newCardDB = await res.json();
            // Nạp thẻ đã có ID xịn từ DB vào màn hình
            setCards(prev => [...prev, newCardDB]); 
          }
        } catch (error) { console.error("Lỗi khi copy thẻ", error); }
      }
    } else {
      alert(`Đã sao chép danh sách sang bảng khác!`);
    }

    setIsCopyingListId(null);
    setActiveListMenu(null);
  };

// Hàm xử lý di chuyển thẻ
  const handleMoveCardSubmit = () => {
    if (!contextMenu || !contextMenu.card) return;
    
    const cardId = contextMenu.card._id;
    // Nếu chọn Inbox thì đích là 'inbox', ngược lại là listId người dùng chọn
    const targetListId = moveToInbox ? 'inbox' : moveDestList; 
    
    // Tìm thẻ cần di chuyển và các thẻ còn lại
    const cardToMove = cards.find(c => c._id === cardId);
    const otherCards = cards.filter(c => c._id !== cardId);

    if (cardToMove && targetListId) {
      // Cập nhật đích đến
      const updatedCard = { ...cardToMove, listId: targetListId };
      
      // Đẩy updatedCard lên ĐẦU mảng, các thẻ cũ nối theo sau
      setCards([updatedCard, ...otherCards]);
    }
    
    setContextMenu(null); // Đóng menu
  };

// --- HÀM CẬP NHẬT ĐA NĂNG (ĐÃ NÂNG CẤP ĐỒNG BỘ ĐA VŨ TRỤ) ---
  const updateSpecificCard = (cardId: string, field: string, value: any) => {
    // 1. Tìm thẻ đang bị tác động để lấy cội nguồn (Khóa chính)
    const targetCard = cards.find(c => c._id === cardId);
    if (!targetCard) return;

    const rootId = targetCard.originalId || targetCard._id;

    // 2. Quét toàn bộ mảng: Cập nhật cho TẤT CẢ các thẻ có chung cội nguồn
    const updatedCards = cards.map(c => {
      if (c._id === rootId || c.originalId === rootId) {
        
        // Gọi API cập nhật cho TỪNG thẻ để Database đồng bộ 100%
        try {
          updateCardInDB(c._id, { [field]: value });
        } catch (error) { console.error("Lỗi đồng bộ API: ", error); }

        return { ...c, [field]: value };
      }
      return c;
    });
    
    // Ép giao diện thay đổi hàng loạt
    setCards(updatedCards);
    
    // 3. Nếu thẻ đó (hoặc phân thân của nó) đang mở Dialog thì cập nhật luôn Dialog
    if (selectedCard && (selectedCard._id === rootId || selectedCard.originalId === rootId)) {
       setSelectedCard({ ...selectedCard, [field]: value });
    }
  };

// --- STATE MỚI CHO LỊCH MINI ---
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  // --- HÀM KIỂM TRA NGÀY HỢP LỆ ---
  const isValidDate = (dateStr: string) => {
    if (dateStr.length !== 10) return false;
    const [d, m, y] = dateStr.split('/').map(Number);
    if (m < 1 || m > 12) return false; // Không có tháng < 1 hoặc > 12
    const daysInMonth = new Date(y, m, 0).getDate(); // Lấy số ngày tối đa của tháng đó
    if (d < 1 || d > daysInMonth) return false; // Không được lố ngày của tháng
    return true;
  };

// 1. Hàm tính toán trạng thái hạn chót (Màu sắc)
  const getDueDateStatus = (card: ICard) => {
    if (card.isCompleted) return 'completed'; // Xanh lá
    if (!card.dueDate) return 'none';

    try {
      const [datePart, timePart] = card.dueDate.split(' ');
      const [d, m, y] = datePart.split('/');
      const [hr, min] = timePart.split(':');
      // Ép thành đối tượng thời gian để so sánh
      const dueDateObj = new Date(Number(y), Number(m) - 1, Number(d), Number(hr), Number(min));
      const now = new Date(); 
      
      const diffMs = dueDateObj.getTime() - now.getTime();
      if (diffMs < 0) return 'overdue'; // Đỏ (Quá hạn)
      if (diffMs <= 48 * 60 * 60 * 1000) return 'due_soon'; // Vàng (Cách hiện tại <= 48h)
      return 'normal'; // Xám (Còn dài)
    } catch (e) { return 'normal'; }
  };

  // 2. Hàm format text hiển thị (VD: 9 thg 4 lúc 15:51)
  const formatDisplayDate = (card: ICard) => {
    const formatShort = (str: string) => {
      if (!str) return '';
      const [datePart, timePart] = str.split(' ');
      const [d, m] = datePart.split('/');
      return `${parseInt(d)} thg ${parseInt(m)} lúc ${timePart}`;
    };
    
    let res = '';
    if (card.isStartDateActive && card.startDate) res += `${formatShort(card.startDate)} - `;
    res += formatShort(card.dueDate || '');
    return res;
  };

// Hàm ép kiểu người dùng gõ vào chuẩn DD/MM/YYYY (Không cho xóa dấu /)
  const handleDateMask = (value: string, setter: (val: string) => void) => {
    const numbers = value.replace(/\D/g, ''); // Xóa hết chữ, chỉ lấy số
    let formatted = numbers.substring(0, 2);
    if (numbers.length > 2) formatted += '/' + numbers.substring(2, 4);
    if (numbers.length > 4) formatted += '/' + numbers.substring(4, 8);
    setter(formatted);
  };

  // Mở Popover và nạp dữ liệu cũ (nếu có)
  const openDatePopover = () => {
    if (selectedCard) {
      setIsStartDateActive(selectedCard.isStartDateActive || false);
      setStartDateStr(selectedCard.startDate ? selectedCard.startDate.split(' ')[0] : '');
      setStartTimeStr(selectedCard.startDate ? selectedCard.startDate.split(' ')[1] : '00:00');
      setDueDateStr(selectedCard.dueDate ? selectedCard.dueDate.split(' ')[0] : '');
      setDueTimeStr(selectedCard.dueDate ? selectedCard.dueDate.split(' ')[1] : '00:00');
      setRepeatMode(selectedCard.repeatMode || 'none');
      setReminder(selectedCard.reminder || '1_day');
    }
    setShowDatePopover(true);
  };

  // Xử lý khi bấm nút LƯU NGÀY THÁNG
  const handleSaveDates = () => {
    if (!selectedCard) return;

    if (!isValidDate(dueDateStr)) {
      alert("❌ Ngày hết hạn không hợp lệ! Vui lòng nhập lại.");
      return; 
    }

    let finalStartStr = startDateStr;
    let finalDueDateStr = dueDateStr;
    // ... (Giữ nguyên phần logic lùi ngày nếu Ngày bắt đầu > Ngày hết hạn của bạn) ...

    const newStartDate = `${finalStartStr} ${startTimeStr}`;
    const newDueDate = `${finalDueDateStr} ${dueTimeStr}`;

    // 1. GÓP TẤT CẢ VÀO 1 CỤC DỮ LIỆU
    const updates = {
      startDate: isStartDateActive ? newStartDate : null,
      dueDate: newDueDate,
      isStartDateActive,
      repeatMode,
      reminder
    };

    const rootId = selectedCard.originalId || selectedCard._id;

    // 2. CẬP NHẬT STATE 1 LẦN DUY NHẤT CHO TOÀN BỘ PHÂN THÂN
    setCards(prevCards => prevCards.map(c => 
      (c._id === rootId || c.originalId === rootId) ? { ...c, ...updates } : c
    ));
    
    // Cập nhật Dialog đang mở
    setSelectedCard({ ...selectedCard, ...updates });
    setShowDatePopover(false);

    // 3. GỌI API LƯU XUỐNG DB
    try {
      updateCardInDB(rootId, updates);
    } catch (e) { console.error("Lỗi lưu ngày", e); }
  };

  // Xử lý khi bấm GỠ BỎ
  const handleRemoveDates = () => {
    if (!selectedCard) return;
    handleUpdateCardDetails('startDate', null);
    handleUpdateCardDetails('dueDate', null);
    handleUpdateCardDetails('isStartDateActive', false);
    setShowDatePopover(false);

    // 👇 THÊM DÒNG NÀY ĐỂ CẬP NHẬT GIAO DIỆN NGAY LẬP TỨC 👇
    setSelectedCard({ ...selectedCard, startDate: null, dueDate: null, isStartDateActive: false });
  };

// Hàm xem file Base64 an toàn
  const handleViewAttachment = (url: string) => {
    const win = window.open();
    if (win) {
      win.document.write(`<iframe src="${url}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%; position:absolute;" allowfullscreen></iframe>`);
    } else {
      alert("Trình duyệt của bạn đã chặn mở Tab mới. Vui lòng cho phép Pop-up!");
    }
  };

// Hàm sao chép liên kết
  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    alert('Đã sao chép liên kết thành công!');
    setActiveAttachMenuId(null); // Đóng menu lại
  };

// 1. Hàm Thêm Link
  const handleAddLinkAttachment = () => {
    if (!linkUrl.trim() || !selectedCard) return;
    const newAttach: IAttachment = {
      id: Date.now().toString(),
      type: 'link',
      url: linkUrl,
      displayText: linkText.trim() || linkUrl, // Nếu không nhập tên, lấy luôn URL làm tên
      addedAt: new Date().toISOString()
    };
    const updatedAttachments = [...(selectedCard.attachments || []), newAttach];
    handleUpdateCardDetails('attachments', updatedAttachments);
    setLinkUrl(''); setLinkText(''); setShowAttachmentPopover(false);
  };

  // 2. Hàm Thêm File (Có check 5MB)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCard) return;

    // Kiểm tra dung lượng 5MB (5 * 1024 * 1024 bytes)
    if (file.size > 5 * 1024 * 1024) {
      alert("File quá lớn! Vui lòng chọn file dưới 5MB.");
      return;
    }

    // Đọc file thành chuỗi Base64 để lưu tạm
    const reader = new FileReader();
    reader.onload = (event) => {
      const newAttach: IAttachment = {
        id: Date.now().toString(),
        type: 'file',
        url: event.target?.result as string,
        displayText: file.name,
        addedAt: new Date().toISOString()
      };
      const updatedAttachments = [...(selectedCard.attachments || []), newAttach];
      handleUpdateCardDetails('attachments', updatedAttachments);
      setShowAttachmentPopover(false);
    };
    reader.readAsDataURL(file);
  };

  // 3. Hàm Xóa & Đổi tên Đính kèm
  const handleRemoveAttachment = (attachId: string) => {
    if (!selectedCard) return;
    const updated = (selectedCard.attachments || []).filter(a => a.id !== attachId);
    handleUpdateCardDetails('attachments', updated);
    setActiveAttachMenuId(null);
  };

  const handleRenameAttachment = () => {
    if (!selectedCard || !editingAttachId) return;
    const updated = (selectedCard.attachments || []).map(a => 
      a.id === editingAttachId ? { ...a, displayText: editAttachText } : a
    );
    handleUpdateCardDetails('attachments', updated);
    setEditingAttachId(null);
  };

// 2. Hàm gọi API để lưu thẻ mới vào đúng List đó

// "Mỏ neo" để nhắm vào khung chứa danh sách thẻ có viền xanh nước biển

// --- CÁC HÀM XỬ LÝ SỰ KIỆN CHUỘT ---
  
  // 1. Khi bắt đầu nhấn chuột xuống
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!boardContentRef.current) return;
    
    setIsMouseDown(true); // Bật công tắc "đang kéo"
    
    // Ghi nhận vị trí ban đầu của chuột so với khung chứa
    setStartX(e.clientX - boardContentRef.current.offsetLeft);
    
    // Ghi nhận vị trí cuộn ngang hiện tại của khung chứa
    setScrollLeft(boardContentRef.current.scrollLeft); 
  };

  // 2. Khi nhả chuột
  const handleMouseUp = () => {
    setIsMouseDown(false); // Tắt công tắc "đang kéo"
  };

  // 3. Khi chuột rời khỏi vùng khung chứa
  const handleMouseLeave = () => {
    setIsMouseDown(false); // Tắt công tắc "đang kéo"
  };

  // 4. Khi chuột đang di chuyển
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isMouseDown || !boardContentRef.current) return; // Nếu không phải đang kéo thì thoát
    
    e.preventDefault(); // Ngăn trình duyệt thực hiện các hành động mặc định (như bôi đen văn bản)
    
    // Tính toán vị trí chuột hiện tại so với khung chứa
    const x = e.clientX - boardContentRef.current.offsetLeft;
    
    // Tính toán khoảng cách đã di chuyển (nhân 1.5 hoặc 2 để tăng tốc độ cuộn nếu muốn)
    const walk = (x - startX) * 1.5; 
    
    // Cập nhật vị trí cuộn của khung chứa
    boardContentRef.current.scrollLeft = scrollLeft - walk; 
  };

  const handleAddCardToList = async (listId: string) => {
    if (!tempNewCardTitle.trim() || !activeBoard) return;
    
    try {
      const res = await fetch('http://localhost:5000/api/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: tempNewCardTitle,
          listId: listId, // Lưu vào đúng ID của danh sách
          boardId: activeBoard._id
        })
      });
      if (res.ok) {
        const newCard = await res.json();
        setCards([...cards, newCard]); // Hiện thẻ mới ra màn hình
        setTempNewCardTitle(''); // 💡 Xóa trắng chữ đi để bạn có thể gõ tiếp thẻ thứ 2 ngay lập tức
      }
    } catch (error) { console.error("Lỗi khi tạo thẻ mới", error); }
  };

  const toggleListCollapse = (listId: string) => {
    setCustomLists(customLists.map(l => l.id === listId ? { ...l, isCollapsed: !l.isCollapsed } : l));
    setActiveListMenu(null); // Đóng menu sau khi thu gọn
  };

  const changeListColor = (listId: string, color: string) => {
    setCustomLists(customLists.map(l => l.id === listId ? { ...l, color } : l));
  };

  const handleCreateList = async () => {
    if (!activeBoard || newListTitle.trim() === '') {
      setIsAddingList(false);
      return;
    }
    try {
      const res = await fetch('http://localhost:5000/api/lists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newListTitle, boardId: activeBoard._id, order: customLists.length })
      });
      if (res.ok) {
        const savedList = await res.json();
        setCustomLists([...customLists, { id: savedList._id, title: savedList.title }]);
        setNewListTitle('');
        setIsAddingList(false);
      }
    } catch (e) { console.error(e); }
  };
  
const handleUpdateBoardTitle = async () => {
    if (!activeBoard || tempBoardTitle.trim() === '' || tempBoardTitle === activeBoard.title) {
      setIsEditingBoardTitle(false);
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/boards/${activeBoard._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: tempBoardTitle })
      });
      if (res.ok) {
        const updated = await res.json();
        setActiveBoard(updated); // Cập nhật tiêu đề trên màn hình
        setBoards(boards.map(b => b._id === updated._id ? updated : b)); // Cập nhật ở Home
      }
    } catch (e) { console.error(e); }
    setIsEditingBoardTitle(false);
  };

  // 2. CHỈ CẬP NHẬT THẺ THẬT (Code tự nhiên ngắn đi 1 nửa!)
  const handleUpdateCardDetails = (field: string, value: any) => {
    if (!selectedCard) return;
    
    // Cập nhật thẻ gốc trên màn hình
    setCards(cards.map(c => c._id === selectedCard._id ? { ...c, [field]: value } : c));
    setSelectedCard({ ...selectedCard, [field]: value });

    // Lưu xuống DB
    try {
      updateCardInDB(selectedCard._id, { [field]: value });
    } catch (e) { console.error(e); }
  };

  const handleBoardDragStart = (e: React.DragEvent, boardId: string) => {
    setDraggedBoardId(boardId);
    // Làm mờ bảng đang được cầm lên
    setTimeout(() => { (e.target as HTMLElement).style.opacity = '0.4'; }, 0);
  };

  const handleBoardDragEnd = (e: React.DragEvent) => {
    (e.target as HTMLElement).style.opacity = '1';
    setDraggedBoardId(null);
  };

  const handleBoardDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Bắt buộc phải có để cho phép thả (Drop)
  };

  const handleBoardDrop = async (e: React.DragEvent, targetBoardId: string) => {
    e.preventDefault();
    // Nếu không cầm bảng nào, hoặc thả đúng vào vị trí cũ thì bỏ qua
    if (!draggedBoardId) return; 

    // --- THÊM ĐOẠN NÀY: Xử lý khi thả Bảng vào Thùng rác ---
    if (targetBoardId === 'trash') {
      try {
        await fetch(`http://localhost:5000/api/boards/${draggedBoardId}`, { method: 'DELETE' });
        setBoards(boards.filter(b => b._id !== draggedBoardId)); // Xóa khỏi màn hình
      } catch (error) { console.error("Lỗi xóa bảng", error); }
      setDraggedBoardId(null);
      return;
    }

      if (draggedBoardId === targetBoardId) return;
// Hàm tạo Danh sách mới (List)
  const handleCreateList = async () => {
    if (!activeBoard || newListTitle.trim() === '') {
      setIsAddingList(false);
      return;
    }
    try {
      const res = await fetch('http://localhost:5000/api/lists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newListTitle, boardId: activeBoard._id, order: customLists.length })
      });
      if (res.ok) {
        const savedList = await res.json();
        // Nhét danh sách mới vào màn hình ngay lập tức
        setCustomLists([...customLists, { id: savedList._id, title: savedList.title }]);
        setNewListTitle('');
        setIsAddingList(false);
      }
    } catch (e) { console.error(e); }
  };


    // 1. Tìm vị trí (index) của bảng đang cầm và bảng bị thả đè lên
    const draggedIndex = boards.findIndex(b => b._id === draggedBoardId);
    const targetIndex = boards.findIndex(b => b._id === targetBoardId);

    // 2. Cắt bảng đang cầm ra khỏi mảng...
    const newBoards = [...boards];
    const [draggedBoard] = newBoards.splice(draggedIndex, 1);
    
    // 3. ...Và chèn nó vào vị trí mới
    newBoards.splice(targetIndex, 0, draggedBoard);

    // 4. Cập nhật lại giao diện
    setBoards(newBoards);
  };


  useEffect(() => { fetchBoards(); }, []);
  const fetchBoards = async () => {
    try { const res = await fetch('http://localhost:5000/api/boards'); if (res.ok) setBoards(await res.json()); } catch (e) { }
  };
  
const handleOpenBoard = async (board: IBoard) => {
    setActiveBoard(board); 
    setCurrentView('board');

    try {
      // 1. TẢI DANH SÁCH (Sử dụng đúng đường dẫn /api/lists/ID)
      const listsRes = await fetch(`http://localhost:5000/api/lists/${board._id}`);
      if (listsRes.ok) {
        const boardLists = await listsRes.json();
        
        // Chuyển đổi _id của MongoDB thành id cho React hiển thị
        const formattedLists = boardLists.map((l: any) => ({
          id: l._id || l.id,
          title: l.title,
          color: l.color,
          isCollapsed: l.isCollapsed
        }));
        setCustomLists(formattedLists); 
      }

      // 2. TẢI THẺ BÀI (Sử dụng đúng đường dẫn bạn đã test thành công)
      const cardsRes = await fetch(`http://localhost:5000/api/cards/${board._id}`);
      if (cardsRes.ok) {
        setCards(await cardsRes.json());
      }
    } catch (e) { 
      console.error("Lỗi tải dữ liệu bảng:", e);
    }
  };

  const handleCreateCard = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newCardTitle.trim() !== '' && activeBoard) {
      try {
        const res = await fetch('http://localhost:5000/api/cards', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: newCardTitle, listId: 'inbox', boardId: activeBoard._id })
        });
        if (res.ok) { setCards([...cards, await res.json()]); setNewCardTitle(''); }
      } catch (e) { }
    }
  };

  const handleCreateBoard = async () => {
    if (boardName.trim() === '') return;
    try {
      const res = await fetch('http://localhost:5000/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: boardName, color: selectedColor })
      });
      if (res.ok) {
        // 1. Lấy dữ liệu cái bảng mới toanh vừa được MongoDB tạo ra
        const newBoard = await res.json(); 
        
        // 2. Làm mới danh sách bảng ở Home
        fetchBoards(); 
        
        // 3. Reset form và đóng Dialog
        setBoardName(''); 
        setIsModalOpen(false);
        
        // 4. MỞ THẲNG BẢNG ĐÓ LÊN LUN! (Tính năng Linh yêu cầu)
        handleOpenBoard(newBoard);
      }
    } catch (error) { 
      alert("Lỗi kết nối khi tạo bảng!"); 
    }
  };

  const updateCardInDB = async (cardId: string, updateData: any) => {
    try {
      await fetch(`http://localhost:5000/api/cards/${cardId}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
    } catch (e) { console.error(e); }
  };

const handleDragStart = (e: React.DragEvent, cardId: string) => { 
    // 👇 PHẢI CÓ DÒNG NÀY ĐỂ BÁO CHO TRÌNH DUYỆT BIẾT ĐANG KÉO THẺ NÀY 👇
    e.dataTransfer.setData('cardId', cardId); 
    
    setDraggedCardId(cardId); 
    setTimeout(() => { (e.target as HTMLElement).style.opacity = '0.5'; }, 0); 
  };
  const handleDragEnd = (e: React.DragEvent) => { (e.target as HTMLElement).style.opacity = '1'; setDraggedCardId(null); };
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); };

  const handleDrop = async (e: React.DragEvent, targetListId: string, targetHour?: number, targetDateStr?: string) => {
    e.preventDefault();
    
    // Lấy ID thẻ từ dataTransfer (An toàn hơn dùng State)
    const cardId = e.dataTransfer.getData('cardId') || draggedCardId;
    if (!cardId) return;

    // 1. XỬ LÝ THÙNG RÁC
    if (targetListId === 'trash') {
      try { 
        await fetch(`http://localhost:5000/api/cards/${cardId}`, { method: 'DELETE' }); 
        setCards(cards.filter(c => c._id !== cardId)); 
      } catch (e) { }
      setDraggedCardId(null);
      return;
    }

    const hourValue = targetHour !== undefined ? targetHour : null;
    const draggedCard = cards.find(c => c._id === cardId);
    if (!draggedCard) return;

    // 2. LOGIC TẠO THẺ GƯƠNG VÀ DI CHUYỂN TRONG LỊCH TRÌNH
    if (targetListId === 'timeline') {
      
      // 👇 Nếu có targetDateStr truyền vào (từ Dạng Tuần) thì dùng, không thì lấy ngày đang xem (Dạng Ngày)
      const finalDateStr = targetDateStr || getFormattedDate(timelineDate); 

      // 🚨 BƯỚC KIỂM TRA BẢO MẬT: CHỈ CHO PHÉP TỐI ĐA 2 THẺ / 1 GIỜ 🚨
      const cardsInSlot = cards.filter(c => c.listId === 'timeline' && c.hour === hourValue && c.scheduleDate === finalDateStr && !c.isArchived && c._id !== cardId);
      if (cardsInSlot.length >= 2) {
        alert("⚠️ Chỉ được xếp tối đa 2 việc trong 1 giờ để đảm bảo hiệu suất làm việc!");
        setDraggedCardId(null);
        return; // Chặn đứng ngay lập tức!
      }

      // TH 2.1: Di chuyển loanh quanh bên trong Lịch trình
      if (draggedCard.listId === 'timeline') {
        setCards(cards.map(c => c._id === cardId ? { ...c, hour: hourValue, scheduleDate: finalDateStr } : c));
        updateCardInDB(cardId, { hour: hourValue, scheduleDate: finalDateStr });
      } 
      // TH 2.2: Kéo từ ngoài vào -> Tạo bản sao rỗng
      else {
        const rootId = draggedCard.originalId || draggedCard._id;
        const newTempCard = {
          _id: `temp_${Date.now()}`,
          title: draggedCard.title, 
          listId: 'timeline',
          hour: hourValue,
          boardId: draggedCard.boardId,
          originalId: rootId,
          isCompleted: false, checklists: [],
          scheduleDate: finalDateStr // Lưu vào đúng ngày bị thả xuống
        };

        setCards(prev => [...prev, newTempCard]);
        try {
          const { _id: unused, ...dataToSave } = newTempCard;
          const res = await fetch('http://localhost:5000/api/cards', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dataToSave) });
          if (res.ok) {
            const savedCard = await res.json();
            const finalCard = { ...savedCard, listId: 'timeline', hour: hourValue, originalId: rootId, scheduleDate: finalDateStr };
            setCards(prev => prev.map(c => c._id === newTempCard._id ? finalCard : c));
          }
        } catch (e) { setCards(prev => prev.filter(c => c._id !== newTempCard._id)); }
      }
      setDraggedCardId(null);
      return;
    }
    
    // 3. DI CHUYỂN BÌNH THƯỜNG
    else {
      if (draggedCard.originalId && targetListId !== 'timeline' && targetListId !== 'trash') {
        alert("❌ Đây là thẻ lịch trình, không thể kéo ra danh sách thường! Hãy lôi thẻ gốc nhé.");
        setDraggedCardId(null);
        return;
      }
      
      const viewingDateStr = getFormattedDate(timelineDate); 

      setCards(prev => prev.map(c => 
        c._id === cardId ? { 
          ...c, 
          listId: targetListId, 
          hour: hourValue,
          // Nếu di chuyển loanh quanh trong timeline, cập nhật lại ngày cho chắc ăn
          scheduleDate: targetListId === 'timeline' ? viewingDateStr : c.scheduleDate 
        } : c
      ));
      
      updateCardInDB(cardId, { 
        listId: targetListId, 
        hour: hourValue,
        scheduleDate: targetListId === 'timeline' ? viewingDateStr : draggedCard.scheduleDate
      });
    }

    setDraggedCardId(null);
  };

  // 3. CHỈ ĐÁNH DẤU HOÀN THÀNH THẺ THẬT
  const toggleMainCardComplete = (cardToToggle: ICard) => {
    const rootId = cardToToggle.originalId || cardToToggle._id;
    const rootCard = cards.find(c => c._id === rootId);
    if (!rootCard) return;

    const newVal = !rootCard.isCompleted;

    // Cập nhật State cho thẻ gốc
    setCards(cards.map(c => c._id === rootId ? { ...c, isCompleted: newVal } : c));
    updateCardInDB(rootId, { isCompleted: newVal });

    if (selectedCard && selectedCard._id === rootId) {
      setSelectedCard({ ...selectedCard, isCompleted: newVal });
    }
  };

  const addChecklistToCard = () => {
    if (!selectedCard || !newChecklistTitle.trim()) return;
    
    const rootId = selectedCard.originalId || selectedCard._id; // Tìm thẻ gốc
    const newChecklist: IChecklist = { id: `cl_${Date.now()}`, title: newChecklistTitle, items: [] };
    const updatedChecklists = [...(selectedCard.checklists || []), newChecklist];

    // Cập nhật cho TẤT CẢ các thẻ có chung cội nguồn
    setCards(cards.map(c => (c._id === rootId || c.originalId === rootId) ? { ...c, checklists: updatedChecklists } : c));
    setSelectedCard({ ...selectedCard, checklists: updatedChecklists });
    updateCardInDB(rootId, { checklists: updatedChecklists });
    
    setShowChecklistPopover(false);
    setNewChecklistTitle('Việc cần làm');

    
  };

  const addChecklistItem = (checklistId: string, text: string) => {
    if (!selectedCard || !text.trim()) return;
    
    const rootId = selectedCard.originalId || selectedCard._id;
    const updatedChecklists = selectedCard.checklists.map(cl => {
      if (cl.id === checklistId) return { ...cl, items: [...cl.items, { id: `item_${Date.now()}`, text, isCompleted: false }] };
      return cl;
    });

    setCards(cards.map(c => (c._id === rootId || c.originalId === rootId) ? { ...c, checklists: updatedChecklists } : c));
    setSelectedCard({ ...selectedCard, checklists: updatedChecklists });
    updateCardInDB(rootId, { checklists: updatedChecklists });
  };

  const toggleChecklistItem = (checklistId: string, itemId: string) => {
    if (!selectedCard) return;
    
    const rootId = selectedCard.originalId || selectedCard._id;
    const updatedChecklists = selectedCard.checklists.map(cl => {
      if (cl.id === checklistId) {
        return { ...cl, items: cl.items.map(item => item.id === itemId ? { ...item, isCompleted: !item.isCompleted } : item) };
      }
      return cl;
    });

    setCards(cards.map(c => (c._id === rootId || c.originalId === rootId) ? { ...c, checklists: updatedChecklists } : c));
    setSelectedCard({ ...selectedCard, checklists: updatedChecklists });
    updateCardInDB(rootId, { checklists: updatedChecklists });
  };


  // ==========================================
  // GIAO DIỆN CHÍNH
  // ==========================================
  if (currentView === 'home') {
     return (
        <div className="p-8">
          <h2 className="text-xl font-bold mb-6 text-gray-200 uppercase tracking-wider">Các Không gian làm việc</h2>
          
          <div className="flex flex-wrap gap-4">
            <div onClick={() => setIsModalOpen(true)} className="w-64 h-24 bg-gray-800 hover:bg-gray-700 cursor-pointer rounded-lg flex items-center justify-center transition shadow-md">
              <span className="text-sm font-medium">Tạo bảng mới</span>
            </div>
            {boards.map((board) => (
              <div key={board._id} 
              // 1. Thêm 5 dòng này để kích hoạt Kéo - Thả
              draggable 
              onDragStart={(e) => handleBoardDragStart(e, board._id)}
              onDragEnd={handleBoardDragEnd}
              onDragOver={handleBoardDragOver}
              onDrop={(e) => handleBoardDrop(e, board._id)}

              onClick={() => handleOpenBoard(board)} style={{ backgroundColor: board.color }} className="w-64 h-24 rounded-lg relative cursor-pointer hover:opacity-90 shadow-md overflow-hidden transition">
                 <div className="absolute bottom-0 w-full bg-black bg-opacity-40 p-2"><p className="text-white font-semibold text-sm truncate">{board.title}</p></div>
              </div>
            ))}
          </div>

          {/* THÙNG RÁC ẨN CHO BẢNG (HOME)            */}
          {/* ======================================= */}
          <div 
            className={`fixed right-0 top-0 bottom-0 w-24 bg-red-900 bg-opacity-95 border-l-4 border-red-500 border-dashed flex flex-col items-center justify-center text-white hover:bg-red-700 transition-transform duration-300 z-50 shadow-2xl 
              ${draggedBoardId ? 'translate-x-0' : 'translate-x-full'}
            `}
            onDragOver={handleBoardDragOver} 
            onDrop={(e) => handleBoardDrop(e, 'trash')}
          >
            <span className="text-4xl mb-3">🗑️</span>
            <span className="text-sm font-bold tracking-widest" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>XÓA BẢNG</span>
          </div>

          {/* Hộp thoại Dialog tạo bảng mới */}
          {isModalOpen && (
            
             <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
             <div className="bg-[#282e33] p-6 rounded-lg w-[400px] relative border border-gray-600 shadow-2xl">
               <button onClick={() => setIsModalOpen(false)} className="absolute top-3 right-4 text-gray-400 hover:text-white text-xl">✕</button>
               <h3 className="text-center font-semibold mb-6 text-lg">Tạo bảng</h3>
               <label className="block text-xs font-bold mb-2 text-gray-300">Phông nền</label>
               <div className="flex gap-2 mb-4">
                 {BACKGROUND_COLORS.map(color => (
                   <div key={color} onClick={() => setSelectedColor(color)} style={{ backgroundColor: color }} className={`w-12 h-8 rounded cursor-pointer transition-all ${selectedColor === color ? 'ring-2 ring-blue-500 scale-110' : 'hover:opacity-80'}`} />
                 ))}
               </div>
               <input type="text" value={boardName} onChange={(e) => setBoardName(e.target.value)} className="w-full p-2 bg-[#22272b] border border-gray-500 rounded text-white mb-2" placeholder="Nhập tên bảng..." autoFocus />
               <button onClick={handleCreateBoard} className="w-full py-2 font-semibold rounded text-white mt-4 bg-blue-600 hover:bg-blue-700">Tạo mới</button>
             </div>
           </div>
          )}
        </div>
      );
  }

  // ==========================================
  // GIAO DIỆN BẢNG (BOARD VIEW)
  // ==========================================
  if (currentView === 'board' && activeBoard) {
    return (
      // Container ngoài cùng bao trọn toàn màn hình, nền xám đen của ứng dụng
      <div className="flex flex-col h-screen bg-[#1d2125] text-gray-300 overflow-hidden">
        
        {/* ========================================== */}
        {/* 1. THANH BAR TOÀN MÀN HÌNH (GLOBAL TOP BAR) */}
        {/* ========================================== */}
        <div className="h-12 bg-[#161a1d] border-b border-gray-700 flex justify-between items-center px-4 flex-shrink-0 z-20">
           <div className="flex items-center gap-4">
              <div onClick={() => setCurrentView('home')} className="font-bold text-xl text-white tracking-wider flex items-center gap-1 opacity-90 hover:opacity-100 cursor-pointer">
                 <button className="bg-blue/30 p-1 rounded text-sm leading-none">📊 Trello</button> 
              </div>
           </div>
           
           <div className="flex items-center gap-154.5">
              <input type="text" placeholder="Tìm kiếm" className="bg-[#22272b] border border-gray-600 rounded px-5 py-1.5 text-sm focus:outline-none focus:border-blue-500 transition w-150" />
              <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center text-white font-bold text-sm cursor-pointer shadow-md">KT</div>
           </div>
        </div>

        {/* ========================================== */}
        {/* 2. KHU VỰC CHỨA CÁC KHUNG (CÓ KHOẢNG TRỐNG)  */}
        {/* ========================================== */}
        <div className="flex-1 flex gap-4 p-4 overflow-hidden items-start">
          
          {/* --- KHUNG 1: HỘP THƯ ĐẾN --- */}
          <div className="w-72 min-w-[250px] max-w-[500px] resize-x overflow-hidden flex flex-col bg-[#161a1d] rounded-2xl border border-gray-700 shadow-xl flex-shrink-0 h-full">
            <div className="flex items-center justify-between mb-2 mt-1 p-3 pb-0">
               <h3 className="font-bold text-sm text-white flex items-center gap-2"><span>📥</span> Hộp thư đến</h3>
               <button className="text-gray-400 hover:text-white">≡</button>
            </div>
            <div className="px-3 mb-2">
              <input type="text" placeholder="Thêm thẻ..." value={newCardTitle} onChange={(e) => setNewCardTitle(e.target.value)} onKeyDown={handleCreateCard} className="w-full bg-[#22272b] p-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 text-white transition" />
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 p-3 pt-0 pr-2 custom-scrollbar">
              {cards.filter(c => c.listId === 'inbox' && !c.isArchived).map(card => (
                <Card key={card._id} card={card} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDoubleClick={() => handleOpenCardDetails(card)} onToggleComplete={toggleMainCardComplete} />
              ))}
            </div>
          </div>

         {/* --- KHUNG 2: LỊCH TRÌNH --- */}
          <div className="w-80 min-w-[300px] max-w-[800px] resize-x overflow-hidden flex flex-col bg-[#161a1d] rounded-2xl border border-gray-700 shadow-xl flex-shrink-0 h-full relative">
             
             {/* 1. THANH CÔNG CỤ & MENU TÙY CHỌN */}
             <div className="flex items-center justify-between p-3 border-b border-gray-700">
               <div className="flex items-center gap-2">
                 <button className="text-gray-400 hover:text-white">📅</button>
                 <span className="font-bold text-sm text-gray-200">
                   Tháng {timelineDate.getMonth() + 1} {timelineView === 'week' && timelineDate.getFullYear()}
                 </span>
               </div>
               
               <div className="flex gap-2 items-center">
                  <div className="flex gap-1">
                    <button onClick={handleTimelinePrevDay} className="bg-[#22272b] hover:bg-[#3d444b] px-2 py-1 rounded text-sm text-gray-300 transition">&lt;</button>
                    <button onClick={handleTimelineToday} className="bg-[#22272b] hover:bg-[#3d444b] px-3 py-1 rounded text-sm font-medium text-gray-300 transition">Hôm nay</button>
                    <button onClick={handleTimelineNextDay} className="bg-[#22272b] hover:bg-[#3d444b] px-2 py-1 rounded text-sm text-gray-300 transition">&gt;</button>
                  </div>
                  
                  {/* NÚT 3 CHẤM MỞ MENU DẠNG XEM */}
                  <div className="relative">
                    <button onClick={() => setShowTimelineMenu(!showTimelineMenu)} className="bg-[#22272b] hover:bg-[#3d444b] px-2 py-1 rounded text-sm text-gray-300 transition">•••</button>
                    
                    {showTimelineMenu && (
                      <div className="absolute top-8 right-0 w-64 bg-[#282e33] border border-gray-600 rounded-lg shadow-2xl z-50 py-2 cursor-default" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-2 px-3 pb-2 border-b border-gray-600">
                          <span className="text-xs font-bold text-gray-400 mx-auto">Tùy chọn phạm vi lịch</span>
                          <button onClick={() => setShowTimelineMenu(false)} className="text-gray-400 hover:text-white absolute right-3">✕</button>
                        </div>
                        <button onClick={() => { setTimelineView('day'); setShowTimelineMenu(false); }} className={`w-full text-left px-4 py-2 hover:bg-[#3d444b] text-sm flex items-center justify-between ${timelineView === 'day' ? 'text-white bg-[#3d444b]' : 'text-gray-300'}`}>
                          <span className="flex items-center gap-2">📅 Ngày</span>
                          {timelineView === 'day' && <span>✔</span>}
                        </button>
                        <button onClick={() => { setTimelineView('week'); setShowTimelineMenu(false); }} className={`w-full text-left px-4 py-2 hover:bg-[#3d444b] text-sm flex items-center justify-between ${timelineView === 'week' ? 'text-white bg-[#3d444b]' : 'text-gray-300'}`}>
                          <span className="flex items-center gap-2">🗓️ Tuần</span>
                          {timelineView === 'week' && <span>✔</span>}
                        </button>
                        <div className="px-4 py-2 mt-2 border-t border-gray-600 flex justify-between items-center">
                          <span className="text-sm text-gray-300">Hiển thị ngày cuối tuần</span>
                          <input type="checkbox" checked={showWeekends} onChange={e => setShowWeekends(e.target.checked)} className="w-8 h-4 cursor-pointer accent-green-500" />
                        </div>
                      </div>
                    )}
                  </div>
               </div>
             </div>
             
             {/* 2. TIÊU ĐỀ CỘT NGÀY (THAY ĐỔI THEO DAY HAY WEEK) */}
             <div className="bg-[#1d2125] py-2 flex border-b border-gray-700 pl-12 pr-2">
                {timelineView === 'day' ? (
                  // TIÊU ĐỀ DẠNG NGÀY
                  <div className="flex-1 flex justify-center items-center">
                    <span className="text-purple-400 font-bold text-sm mr-2">{['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][timelineDate.getDay()]}</span>
                    <span className="bg-purple-400 bg-opacity-30 text-purple-300 font-bold rounded-full w-7 h-7 flex items-center justify-center text-sm shadow-md">{timelineDate.getDate()}</span>
                  </div>
                ) : (
                  // TIÊU ĐỀ DẠNG TUẦN (Map ra 7 cột)
                  <div className="flex-1 flex justify-between">
                    {getWeekDates(timelineDate).map((date, idx) => {
                      const isToday = getFormattedDate(date) === getFormattedDate(new Date());
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center justify-center gap-1 border-l border-gray-700 first:border-l-0">
                          <span className="text-[10px] font-bold text-gray-500">{['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][date.getDay()]}</span>
                          <span className={`font-bold w-6 h-6 flex items-center justify-center rounded-full text-xs ${isToday ? 'bg-purple-500 text-white' : 'text-gray-300'}`}>
                            {date.getDate()}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
             </div>

             {/* 3. KHUNG LƯỚI 24 GIỜ VÀ RẢI THẺ */}
             <div className="flex-1 overflow-y-auto relative scrollbar-thin bg-[#1d2125]">
              {(() => {
                const currentHour = new Date().getHours();
                const weekDatesStrs = timelineView === 'week' ? getWeekDates(timelineDate).map(d => getFormattedDate(d)) : [getFormattedDate(timelineDate)];

                return Array.from({ length: 24 }).map((_, hour) => (
                  <div key={hour} className="min-h-[50px] border-b border-gray-700 flex">
                    
                    {/* Cột hiển thị số giờ bên trái */}
                    <div className="w-12 flex-shrink-0 flex items-start justify-center pt-1 border-r border-gray-700">
                      <span className="text-[10px] font-medium text-gray-500">{hour < 10 ? `0${hour}` : hour} giờ</span>
                    </div>

                    {/* Các cột thả thẻ */}
                    <div className="flex-1 flex">
                      {weekDatesStrs.map((dateStr, colIdx) => {
                        const isCurrentHourBlock = dateStr === getFormattedDate(new Date()) && hour === currentHour;
                        
                        return (
                          <div 
                            key={colIdx} 
                            className={`flex-1 flex flex-col gap-1 p-1 border-l border-gray-700 first:border-l-0 transition ${isCurrentHourBlock ? 'bg-gray-600 bg-opacity-30' : 'hover:bg-white hover:bg-opacity-5'}`}
                            onDragOver={handleDragOver} 
                            // 👇 TRUYỀN NGÀY VÀO HÀM DROP ĐỂ NÓ BIẾT ĐANG THẢ VÀO CỘT NÀO 👇
                            onDrop={(e) => handleDrop(e, 'timeline', hour, dateStr)}
                          >
                            
                            {/* Rải thẻ vào đúng ngày và đúng giờ */}
                            {cards.filter(c => c.listId === 'timeline' && c.hour === hour && c.scheduleDate === dateStr && !c.isArchived).map(card => {
                               const rootCard = cards.find(r => r._id === (card.originalId || card._id)) || card;

                               return (
                               <div 
                                 key={card._id} draggable onDragStart={(e) => handleDragStart(e, card._id)} onDragEnd={handleDragEnd} onDoubleClick={() => handleOpenCardDetails(card)} 
                                 // CHỈNH GIAO DIỆN THẺ: Nếu là tuần thì bóp méo, nếu ngày thì bự ra
                                 className={`bg-[#5e4db2] text-white p-1 rounded cursor-grab shadow-sm overflow-hidden flex items-center 
                                   ${timelineView === 'week' ? 'w-full text-[10px] justify-center h-5' : 'text-xs gap-1.5 min-h-[24px]'} 
                                   ${rootCard.isCompleted ? 'opacity-50' : 'hover:ring-1 hover:ring-white'}
                                 `}
                               >
                                 {/* Nút check (Ẩn đi nếu dạng Tuần quá chật, hiện lên nếu Ngày) */}
                                 {timelineView === 'day' && (
                                   <div onClick={(e) => { e.stopPropagation(); toggleMainCardComplete(rootCard); }} className={`flex-shrink-0 flex items-center justify-center w-3 h-3 rounded cursor-pointer border ${rootCard.isCompleted ? 'bg-green-500 border-green-500' : 'border-white hover:bg-purple-400'}`}>
                                     {rootCard.isCompleted && <span className="text-[8px] font-bold text-white leading-none">✔</span>}
                                   </div>
                                 )}

                                 {/* Tên thẻ: Nếu Dạng tuần chỉ lấy 1 chữ cái đầu + "...", Dạng ngày lấy đủ */}
                                 <div className={`flex items-center gap-1 overflow-hidden ${rootCard.isCompleted ? 'line-through' : ''}`}>
                                   {timelineView === 'week' ? (
                                      <div className="flex items-center gap-0.5">
                                        <span className="w-1.5 h-1.5 rounded-full border border-white"></span>
                                        <span className="font-medium truncate">{rootCard.title.charAt(0).toLowerCase()}...</span>
                                      </div>
                                   ) : (
                                      <>
                                        {card.originalId && <span className="opacity-70 text-[10px]">🔗</span>} 
                                        <span className="truncate block font-medium">{rootCard.title}</span>
                                      </>
                                   )}
                                 </div>
                               </div>
                            )})}

                          </div>
                        )
                      })}
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>

          {/* ========================================== */}
        {/* KHU VỰC BÊN PHẢI: BẢNG CHÍNH (CÓ MÀU NỀN)    */}
        {/* ========================================== */}
        <div className="flex-1 flex flex-col rounded-2xl overflow-hidden shadow-2xl h-full relative border border-white border-opacity-20" style={{ backgroundColor: activeBoard.color }}>

          {/* THANH TOP BAR CỦA BẢNG */}
          <div className="bg-black bg-opacity-20 p-3 flex justify-between items-center text-white backdrop-blur-md shadow-sm">
            <div className="flex items-center gap-3 px-2">
              {isEditingBoardTitle ? (
                <input type="text" autoFocus value={tempBoardTitle} onChange={(e) => setTempBoardTitle(e.target.value)} onBlur={handleUpdateBoardTitle} onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateBoardTitle(); }} className="bg-[#22272b] text-white px-3 py-1 outline-none border border-blue-500 rounded text-lg font-bold w-full max-w-[300px]" />
              ) : (
                <h1 onClick={() => { setTempBoardTitle(activeBoard.title); setIsEditingBoardTitle(true); }} className="font-bold text-lg cursor-pointer hover:bg-purple-900 hover:bg-opacity-20 px-3 py-1 rounded transition truncate max-w-[300px]">
                  {activeBoard.title}
                </h1>
              )}
              {/* NÚT CHUYỂN ĐỔI DẠNG XEM */}
              <div className="flex items-center relative group">
                 <select 
                   value={boardView} 
                   onChange={(e) => setBoardView(e.target.value as any)}
                   className="bg-blue bg-opacity-20 hover:bg-opacity-30 px-6 py-1.5 rounded text-sm font-semibold flex items-center gap-2 transition appearance-none cursor-pointer outline-none text-white font-bold"
                 >
                   <option value="kanban" className="bg-[#282e33] text-white">📊 Dạng Bảng (Kanban)</option>
                   <option value="table" className="bg-[#282e33] text-white">🗄️ Dạng Bảng (Table)</option>
                   <option value="calendar" className="bg-[#282e33] text-white">📅 Dạng Lịch</option>
                  <option value="timeline" className="bg-[#282e33] text-white">📅 Dạng Lịch Trình</option>

                 </select>
                 <div className="absolute right-2 pointer-events-none text-xs">▼</div>
              </div>
            </div>

            <div className="flex items-center gap-2 pr-2">
               <button className="hover:bg-white hover:bg-opacity-20 px-3 py-1.5 rounded text-sm font-medium transition flex items-center gap-1">🚀 Power-up</button>
                <span className="w-[1px] h-4 bg-gray-400 opacity-50 mx-1"></span>

               <button className="hover:bg-white hover:bg-opacity-20 px-3 py-1.5 rounded text-sm font-medium transition flex items-center gap-1">⚡ Tự động hóa</button>
            </div>
          </div>

          {/* ========================================== */}
          {/* LUỒNG 1: DẠNG KANBAN (NGUYÊN MẪU)            */}
          {/* ========================================== */}
          {boardView === 'kanban' && (
          /* DANH SÁCH THẺ (CHỈ CUỘN NGANG VÙNG NÀY) */
          <div 
            // 1. GẮN MỎ NEO
            ref={boardContentRef}
            
            // 2. GẮN 4 SỰ KIỆN CHUỘT
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
            
           
            className="flex-1 overflow-x-auto overflow-y-hidden flex gap-4 p-4 items-start scrollbar-thin">
            
            {/* Vòng lặp các danh sách */}
            {customLists.map(list => (
              <div 
                key={list.id} 
                className={`rounded-xl flex flex-col border border-gray-700 flex-shrink-0 max-h-full shadow-lg transition-all duration-300 relative ${list.isCollapsed ? 'w-12 min-w-[48px] items-center py-3 cursor-pointer hover:opacity-80' : 'w-72 p-2'}`}
                style={{ backgroundColor: list.color || '#101204' }}
                onClick={() => list.isCollapsed && toggleListCollapse(list.id)}
                onMouseDown={(e) => e.stopPropagation()}

                /* 👇 3 DÒNG THÊM MỚI ĐỂ KÉO THẢ DANH SÁCH 👇 */
                draggable={!list.isCollapsed} // Cho phép nắm kéo (trừ khi đang bị thu gọn)
                onDragStart={(e) => handleListDragStart(e, list.id)} 
                onDrop={(e) => handleCombinedDrop(e, list.id)} // Dùng hàm thả tổng hợp
                onDragOver={handleDragOver}
              >

                {list.isCollapsed ? (
                  <div className="flex-1 flex flex-col items-center w-full opacity-70 hover:opacity-100 transition-opacity">
                    <span className="text-gray-400 mb-4 font-bold text-lg">◧</span>
                    <h3 className="font-bold text-sm text-gray-300 tracking-wider whitespace-nowrap" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
                      {list.title}
                    </h3>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-center mb-2 px-2 group mt-1 relative">
                      <div className="flex-1 flex items-center gap-2 overflow-hidden pr-2">
                        {editingListId === list.id ? (
                          <input 
                            type="text" autoFocus defaultValue={list.title}
                            onBlur={(e) => { setCustomLists(customLists.map(l => l.id === list.id ? {...l, title: e.target.value} : l)); setEditingListId(null); }}
                            onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                            className="bg-[#22272b] text-white px-2 py-1 outline-none border border-blue-500 rounded text-sm font-bold w-full"
                          />
                        ) : (
                          <>
                            <h3 className="font-bold text-sm truncate text-white">{list.title}</h3>
                            <button onClick={() => setEditingListId(list.id)} className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white transition">✏️</button>
                          </>
                        )}
                      </div>

                      <button onClick={(e) => { e.stopPropagation(); setActiveListMenu(activeListMenu === list.id ? null : list.id); }} className="text-gray-400 hover:text-white hover:bg-white hover:bg-opacity-10 px-1.5 py-0.5 rounded transition flex-shrink-0">
                        •••
                      </button>

                      {/* Menu Popover "Thao tác" Của Danh Sách */}
                      {activeListMenu === list.id && (
                        <div className="absolute top-8 right-0 w-64 bg-[#282e33] border border-gray-600 p-2 rounded-lg shadow-2xl z-50 flex flex-col cursor-default" onClick={(e) => e.stopPropagation()}>
                          
                          {/* TIÊU ĐỀ MENU TỰ ĐỘNG ĐỔI TÙY TRẠNG THÁI */}
                          <div className="flex justify-between items-center mb-2 px-2 pb-2 border-b border-gray-600 relative">
                            {isCopyingListId === list.id && (
                              <button onClick={() => setIsCopyingListId(null)} className="text-gray-400 hover:text-white absolute left-1">🔙</button>
                            )}
                            <span className="text-sm font-bold text-gray-300 mx-auto">
                              {isCopyingListId === list.id ? 'Sao chép danh sách' : 'Thao tác'}
                            </span>
                            <button onClick={() => { setActiveListMenu(null); setIsCopyingListId(null); }} className="text-gray-400 hover:text-white absolute right-1">✕</button>
                          </div>
                          
                          {/* =================================================== */}
                          {/* TRẠNG THÁI 1: MENU CHÍNH CỦA DANH SÁCH              */}
                          {/* =================================================== */}
                          {isCopyingListId !== list.id && (
                            <>
                              <button onClick={() => toggleListCollapse(list.id)} className="text-left px-2 py-1.5 hover:bg-[#3d444b] rounded text-sm text-gray-300 transition mb-1">
                                ◧ Thu gọn danh sách
                              </button>
                              
                              {/* 👇 NÚT MỞ MENU SAO CHÉP 👇 */}
                              <button onClick={() => { setIsCopyingListId(list.id); setCopyListTitle(list.title); setCopyListDestBoard(activeBoard?._id || ''); }} className="text-left px-2 py-1.5 hover:bg-[#3d444b] rounded text-sm text-gray-300 transition mb-2">
                                📄 Sao chép danh sách
                              </button>

                              {/* 👇 THÊM NÚT LƯU TRỮ VÀO ĐÂY 👇 */}
                              <button onClick={() => {
                                if(window.confirm("Bạn có chắc muốn lưu trữ danh sách này?")) {
                                  setCustomLists(customLists.filter(l => l.id !== list.id));
                                  setActiveListMenu(null);
                                  // (Nhớ thêm fetch API xóa list ở đây nếu cần lưu vào DB nhé)
                                }
                              }} className="text-left px-2 py-1.5 hover:bg-red-900 hover:text-white rounded text-sm text-red-400 transition mb-2 border-t border-gray-600">
                                📦 Lưu trữ danh sách
                              </button>
                              
                              <div className="px-2 pt-2 border-t border-gray-600">
                                <span className="text-xs font-bold text-gray-400 mb-2 block">Đổi màu nền:</span>
                                <div className="flex gap-2 flex-wrap">
                                  {['#101204', '#162b4d', '#216e4e', '#7f5f01', '#5e4db2', '#ae2e24'].map(colorCode => (
                                    <div key={colorCode} onClick={() => changeListColor(list.id, colorCode)} className="w-8 h-6 rounded cursor-pointer border border-gray-500 hover:scale-110 transition shadow-sm" style={{ backgroundColor: colorCode }} />
                                  ))}
                                </div>
                              </div>
                            </>
                          )}

                          {/* =================================================== */}
                          {/* TRẠNG THÁI 2: FORM SAO CHÉP DANH SÁCH               */}
                          {/* =================================================== */}
                          {isCopyingListId === list.id && (
                            <div className="px-2 pb-2 flex flex-col gap-3">
                              
                              {/* Nhập tên cho bản sao */}
                              <div>
                                <span className="text-xs font-bold text-gray-400 block mb-1">Tên</span>
                                <textarea 
                                  autoFocus
                                  value={copyListTitle} 
                                  onChange={(e) => setCopyListTitle(e.target.value)} 
                                  className="w-full bg-[#22272b] p-2 rounded text-sm text-white outline-none border border-blue-500 resize-none h-16"
                                />
                              </div>

                              <div className="text-xs font-bold text-gray-400 mt-1">Sao chép tới…</div>

                              {/* Chọn Bảng đích */}
                              <div className="flex flex-col bg-[#3d444b] p-2 rounded">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Bảng</span>
                                <select 
                                  value={copyListDestBoard} 
                                  onChange={(e) => setCopyListDestBoard(e.target.value)} 
                                  className="bg-transparent text-sm text-white font-bold outline-none cursor-pointer w-full mt-1 appearance-none"
                                >
                                  {/* Tương tự Di chuyển thẻ, map danh sách Bảng ra đây */}
                                  {boards.map(board => (
                                    <option key={board._id} value={board._id} className="bg-[#282e33] text-white">
                                      {board.title}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <button 
                                onClick={() => handleCopyList(list.id)} 
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 rounded text-sm mt-2 transition"
                              >
                                Tạo danh sách
                              </button>
                            </div>
                          )}

                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar min-h-[10px]">
                      {cards.filter(c => c.listId === list.id && !c.isArchived).map(card => (
                        <Card 
                          key={card._id} 
                          card={card} 
                          onDragStart={handleDragStart} 
                          onDragEnd={handleDragEnd} 
                          onDoubleClick={() => handleOpenCardDetails(card)} 
                          onToggleComplete={toggleMainCardComplete} 
                          
                          // 👇 THÊM 3 DÒNG NÀY CHO MENU CHUỘT PHẢI 👇
                          onContextMenu={(e, c) => {
                            e.preventDefault(); e.stopPropagation();
                            setContextMenu({ card: c, x: e.clientX, y: e.clientY, mode: 'main' });
                          }}
                          isInlineEditing={inlineEditCardId === card._id}
                          onInlineEditSave={(id, title) => { updateSpecificCard(id, 'title', title); setInlineEditCardId(null); }}
                        />
                      ))}
                    </div>
                    
                   {/* --- KHU VỰC NÚT THÊM THẺ BÀI --- */}
                  {addingCardListId === list.id ? (
                    <div className="mt-2">
                      <textarea
                        autoFocus
                        placeholder="Nhập tiêu đề cho thẻ này..."
                        value={tempNewCardTitle}
                        onChange={(e) => setTempNewCardTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault(); // Ngăn việc tự động xuống dòng
                            handleAddCardToList(list.id);
                          }
                        }}
                        className="w-full bg-[#22272b] p-2 rounded-lg text-sm text-white outline-none border border-blue-500 shadow-md resize-none min-h-[65px] mb-1"
                      />
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleAddCardToList(list.id)} className="bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded text-sm font-bold text-white transition">
                          Thêm thẻ
                        </button>
                        <button onClick={() => { setAddingCardListId(null); setTempNewCardTitle(''); }} className="text-gray-400 hover:text-white text-xl px-2 font-bold transition">
                          ✕
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button 
                      onClick={() => { setAddingCardListId(list.id); setTempNewCardTitle(''); }} 
                      className="w-full text-left text-gray-400 hover:bg-[#282e33] hover:text-white p-2 rounded-lg mt-2 text-sm transition font-medium flex items-center gap-2"
                    >
                      <span className="text-lg leading-none">+</span> Thêm thẻ
                    </button>
                  )}
                  </>
                )}
              </div>
            ))}

            {/* NÚT THÊM DANH SÁCH (CÓ BIẾN HÌNH) */}
            <div className="w-72 flex-shrink-0 shadow-sm h-max"
            
            onMouseDown={(e) => e.stopPropagation()}>
              {isAddingList ? (
                <div className="bg-[#101204] p-2 rounded-xl border border-blue-900 shadow-2xl">
                  <input 
                    type="text" autoFocus placeholder="Nhập tiêu đề danh sách..."
                    value={newListTitle} onChange={(e) => setNewListTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCreateList()}
                    className="w-full bg-[#22272b] p-2 rounded text-sm text-white outline-none mb-2 border border-blue-500 focus:border-blue-400"
                  />
                  <div className="flex items-center gap-2">
                    <button onClick={handleCreateList} className="bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded text-sm font-bold text-white transition">Thêm danh sách</button>
                    <button onClick={() => setIsAddingList(false)} className="text-gray-400 hover:text-white text-xl px-2 font-bold">✕</button>
                  </div>
                </div>
              ) : (
                <div onClick={() => setIsAddingList(true)} className="bg-blue bg-opacity-20 border border-white border-opacity-30 hover:bg-opacity-30 text-white rounded-xl p-3 cursor-pointer transition flex items-center gap-2 font-medium">
                  <span className="text-xl leading-none mb-0.5">+</span> Thêm danh sách khác
                </div>
              )}
            </div>

            {/* THÙNG RÁC ẨN BÊN LỀ PHẢI CỦA BẢNG CHÍNH */}
            {/* Dùng absolute thay vì fixed để không bị tràn ra ngoài */}
            {/* ======================================= */}
            <div 
              className={`absolute right-4 top-19 bottom-4 w-24 bg-orange-800 bg-opacity-90 rounded-xl border-2 border-red-500 border-dashed flex flex-col items-center justify-center text-white hover:bg-red-700 transition-all duration-300 z-50 shadow-2xl flex-shrink-0 
                ${draggedCardId ? 'translate-x-0 opacity-100' : 'translate-x-[150%] opacity-0'}
              `}
              onDragOver={handleDragOver} 
              onDrop={(e) => handleDrop(e, 'trash')}
            >
              <span className="text-3xl mb-3">🗑️</span>
              <span className="text-xs font-bold tracking-widest text-center">XÓA THẺ</span>
            </div>

          </div>
          )}

          {/* ========================================== */}
          {/* LUỒNG 2: DẠNG BẢNG (TABLE VIEW) MỚI TẠO      */}
          {/* ========================================== */}
          {boardView === 'table' && (
            <div className="flex-1 overflow-y-auto bg-[#1d2125] p-8 text-gray-300">
               <div className="max-w-6xl mx-auto">
                 
                 {/* Header của Table */}
                 <div className="grid grid-cols-12 gap-4 pb-2 border-b border-gray-600 font-bold text-sm text-gray-400 mb-2 px-2">
                   <div className="col-span-5">Thẻ</div>
                   <div className="col-span-3">Danh sách</div>
                   <div className="col-span-2">Nhãn</div>
                   <div className="col-span-2">Ngày hết hạn</div>
                 </div>

                 {/* Danh sách Thẻ */}
                 <div className="flex flex-col">
                   {cards.filter(c => !c.isArchived && c.listId !== 'timeline').map(card => (
                     <div 
                       key={card._id}
                       // 👇 KẾ THỪA CHỨC NĂNG DOUBLE CLICK VÀ CHUỘT PHẢI 👇
                       onDoubleClick={() => handleOpenCardDetails(card)}
                       onContextMenu={(e) => {
                         e.preventDefault(); e.stopPropagation();
                         setContextMenu({ card: card, x: e.clientX, y: e.clientY, mode: 'main' });
                       }}
                       className="grid grid-cols-12 gap-4 items-center py-3 px-2 border-b border-gray-700 hover:bg-[#282e33] transition cursor-pointer group"
                     >
                       {/* Cột 1: Tên thẻ */}
                       <div className="col-span-5 font-medium text-white flex items-center gap-3 truncate">
                          <div onClick={(e) => { e.stopPropagation(); toggleMainCardComplete(card); }} className={`w-4 h-4 flex-shrink-0 rounded-sm border flex items-center justify-center transition ${card.isCompleted ? 'bg-green-500 border-green-500' : 'border-gray-400 hover:bg-gray-700'}`}>
                             {card.isCompleted && <span className="text-[10px] text-white">✔</span>}
                          </div>
                          <span className={card.isCompleted ? ' text-gray-500' : ''}>{card.title}</span>
                       </div>

                       {/* Cột 2: Tên Danh sách */}
                       <div className="col-span-3 text-sm truncate">
                         {customLists.find(l => l.id === card.listId)?.title || 'Hộp thư đến'}
                       </div>

                       {/* Cột 3: Nhãn */}
                       <div className="col-span-2">
                         {card.labelColor && (
                           <div className="w-10 h-3 rounded-sm opacity-80" style={{ backgroundColor: card.labelColor }}></div>
                         )}
                       </div>

                       {/* Cột 4: Ngày hết hạn */}
                       <div className="col-span-2 flex items-center gap-2">
                         {card.dueDate && (
                            <span className={`text-xs px-2 py-1 rounded font-bold ${getDueDateStatus(card) === 'overdue' ? 'bg-red-500 text-white' : getDueDateStatus(card) === 'due_soon' ? 'bg-yellow-600 text-white' : card.isCompleted ? 'bg-green-600 text-white' : 'bg-[#2b3035]'}`}>
                              {formatDisplayDate(card)}
                            </span>
                         )}
                       </div>
                     </div>
                   ))}
                 </div>

                 {/* Khu vực nút + Thêm ở dưới cùng */}
                 <div className="mt-4 relative">
                   <button onClick={() => setShowTableAddMenu(!showTableAddMenu)} className="flex items-center gap-2 text-gray-400 hover:bg-[#282e33] hover:text-white px-3 py-2 rounded transition">
                     <span className="text-lg leading-none">+</span> Thêm
                   </button>

                   {/* Popover Menu: Chọn Thẻ hay Danh sách */}
                   {showTableAddMenu && (
                     <div className="absolute top-10 left-0 w-48 bg-[#282e33] border border-gray-600 rounded-lg shadow-2xl py-2 z-10" onClick={e => e.stopPropagation()}>
                       <button onClick={() => { setShowTableAddCardModal(true); setShowTableAddMenu(false); }} className="w-full text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-white">Thẻ</button>
                       <button onClick={() => { setShowTableAddListModal(true); setShowTableAddMenu(false); }} className="w-full text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-white">Danh sách</button>
                     </div>
                   )}
                 </div>

               </div>
            </div>
          )}

          {/* ========================================== */}
          {/* LUỒNG 3: DẠNG LỊCH (CALENDAR VIEW)           */}
          {/* ========================================== */}
          {boardView === 'calendar' && (
            <div className="flex-1 flex flex-col bg-[#1d2125] text-gray-300 relative border-l border-gray-700">
              
              {/* 1. THANH CÔNG CỤ LỊCH */}
              <div className="flex items-center justify-start p-3 border-b border-gray-700 gap-4 bg-[#23272b]">
                <div className="relative group">
                  <select 
                    value={calendarMode} 
                    onChange={(e) => setCalendarMode(e.target.value as any)}
                    className="bg-[#2b3035] hover:bg-[#3d444b] px-3 py-1.5 rounded text-sm font-bold text-gray-300 transition appearance-none cursor-pointer outline-none"
                  >
                    <option value="month">Tháng</option>
                    <option value="week">Tuần</option>
                  </select>
                  <span className="absolute right-2 top-2 pointer-events-none text-xs text-gray-400">▼</span>
                </div>

                <div className="flex gap-1 items-center">
                  <button onClick={handleCalendarPrev} className="bg-[#2b3035] hover:bg-[#3d444b] px-3 py-1.5 rounded text-sm font-bold text-gray-300 transition">&lt;</button>
                  <button onClick={handleCalendarToday} className="bg-[#2b3035] hover:bg-[#3d444b] px-3 py-1.5 rounded text-sm font-bold text-gray-300 transition">Hôm nay</button>
                  <button onClick={handleCalendarNext} className="bg-[#2b3035] hover:bg-[#3d444b] px-3 py-1.5 rounded text-sm font-bold text-gray-300 transition">&gt;</button>
                </div>
                
                <span className="font-bold text-lg text-white ml-2">
                  thg {calendarViewDate.getMonth() + 1} {calendarViewDate.getFullYear()}
                </span>
              </div>

              {/* 2. LƯỚI LỊCH */}
              <div className="flex-1 flex flex-col overflow-hidden relative">
                
                {/* Tiêu đề Thứ */}
                <div className="grid grid-cols-7 border-b border-gray-700 bg-[#1d2125] flex-shrink-0">
                  {['Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7', 'CN'].map((d, i) => {
                    // Căn chỉnh chữ theo hình: Nếu là Tuần thì có thêm ngày, Nếu Tháng thì chỉ có Thứ
                    let headerText = d;
                    if (calendarMode === 'week') {
                      const weekDate = getWeekDates(calendarViewDate)[i];
                      headerText = `${d} ${weekDate.getDate()}`;
                    }
                    return (
                      <div key={d} className="text-center py-2 text-xs font-bold text-gray-300 border-r border-gray-700 last:border-r-0">
                        {headerText}
                      </div>
                    );
                  })}
                </div>

                {/* Các Ô Ngày */}
                <div className={`flex-1 grid grid-cols-7 ${calendarMode === 'month' ? 'auto-rows-fr' : 'grid-rows-1'} overflow-y-auto`}>
                  {(calendarMode === 'month' ? getMonthGrid(calendarViewDate) : getWeekDates(calendarViewDate)).map((date, idx) => {
                    const isToday = getFormattedDate(date) === getFormattedDate(new Date());
                    const isCurrentMonth = date.getMonth() === calendarViewDate.getMonth();
                    const dayCards = getCardsForDate(date);

                    return (
                      <div key={idx} onDragOver={handleDragOver} onDrop={(e) => handleCalendarDrop(e, date)} className={`border-r border-b border-gray-700 p-1 flex flex-col gap-1 transition hover:bg-white hover:bg-opacity-5 ${!isCurrentMonth && calendarMode === 'month' ? 'bg-[#161a1d] opacity-50' : ''}`}>
                        
                        {/* Số của ngày */}
                        {calendarMode === 'month' && (
                          <div className={`text-right text-xs font-bold mb-1 p-1 ${isToday ? 'text-blue-400' : 'text-gray-400'}`}>
                            <span className={isToday ? 'bg-blue-600 bg-opacity-20 px-1.5 py-0.5 rounded text-blue-300' : ''}>
                              {date.getDate()} {date.getDate() === 1 ? `thg ${date.getMonth() + 1}` : ''}
                            </span>
                          </div>
                        )}

                        {/* Danh sách thẻ trong ngày đó */}
                        <div className="flex-1 overflow-y-auto scrollbar-thin flex flex-col gap-1 px-1">
                          {dayCards.map(card => {
                            // Áp dụng Đánh tráo Thẻ Gốc nếu là thẻ sao chép
                            const rootCard = cards.find(r => r._id === (card.originalId || card._id)) || card;
                            const timeStr = card.dueDate ? card.dueDate.split(' ')[1] : '';

                            return (
                              <div 
                                key={card._id}
                                // 👇 THÊM 3 DÒNG NÀY ĐỂ BẬT KÉO THẢ 👇
                                draggable 
                                onDragStart={(e) => handleDragStart(e, rootCard._id)} 
                                onDragEnd={handleDragEnd}

                                onDoubleClick={() => handleOpenCardDetails(card)}
                                onContextMenu={(e) => {
                                  e.preventDefault(); e.stopPropagation();
                                  setContextMenu({ card: rootCard, x: e.clientX, y: e.clientY, mode: 'main' });
                                }}
                                className={`text-xs px-2 py-1 rounded truncate cursor-pointer shadow-sm border border-transparent hover:border-gray-500 flex items-center gap-1.5 ${rootCard.isCompleted ? 'bg-gray-700 bg-opacity-40 text-gray-500 line-through' : 'bg-[#2b3035] text-gray-200'}`}
                                style={{ borderLeftColor: rootCard.labelColor || 'transparent', borderLeftWidth: rootCard.labelColor ? '3px' : '1px' }}
                              >
                                {timeStr && <span className="opacity-70 text-[10px]">{timeStr}</span>}
                                {rootCard.title}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* 3. NÚT "+ THÊM" BÊN GÓC TRÁI DƯỚI (Tái sử dụng State của Dạng Bảng) */}
                <div className="absolute bottom-6 left-6 z-20">
                   <button 
                     onClick={() => setShowTableAddMenu(!showTableAddMenu)} 
                     className="flex items-center gap-2 bg-[#2b3035] hover:bg-[#3d444b] border border-gray-600 text-gray-300 px-3 py-1.5 rounded-lg transition shadow-xl font-bold text-sm"
                   >
                     <span className="text-lg leading-none mb-0.5">+</span> Thêm
                   </button>
                   
                   {/* Dùng chung Popover Menu chọn Thẻ/Danh sách của Dạng Bảng */}
                   {showTableAddMenu && (
                     <div className="absolute bottom-full left-0 mb-2 w-48 bg-[#282e33] border border-gray-600 rounded-lg shadow-2xl py-2 z-30" onClick={e => e.stopPropagation()}>
                       <button onClick={() => { setShowTableAddCardModal(true); setShowTableAddMenu(false); }} className="w-full text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-white transition">Thẻ</button>
                       <button onClick={() => { setShowTableAddListModal(true); setShowTableAddMenu(false); }} className="w-full text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-white transition">Danh sách</button>
                     </div>
                   )}
                </div>

              </div>
            </div>
          )}

          {/* ========================================== */}
          {/* LUỒNG 4: DẠNG BẢNG LỊCH TRÌNH (TIMELINE)     */}
          {/* ========================================== */}
          {boardView === 'timeline' && (
            <div className="flex-1 flex flex-col bg-[#1d2125] text-gray-300 relative border-l border-gray-700 overflow-hidden">
              
              {/* 1. THANH CÔNG CỤ TÙY CHỈNH */}
              <div className="flex items-center justify-start p-3 border-b border-gray-700 gap-4 bg-[#23272b] flex-shrink-0 z-20">
                <span className="font-bold text-lg text-white w-48">
                  thg {boardTimelineDate.getMonth() + 1} {boardTimelineDate.getFullYear()}
                </span>
                
                <div className="flex gap-1 items-center">
                  <button onClick={() => setBoardTimelineDate(prev => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - (boardTimelineMode==='week'?7:30)))} className="bg-[#2b3035] hover:bg-[#3d444b] px-3 py-1.5 rounded text-sm font-bold transition">&lt;</button>
                  <button onClick={() => setBoardTimelineDate(new Date())} className="bg-[#2b3035] hover:bg-[#3d444b] px-3 py-1.5 rounded text-sm font-bold transition">Hôm nay</button>
                  <button onClick={() => setBoardTimelineDate(prev => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + (boardTimelineMode==='week'?7:30)))} className="bg-[#2b3035] hover:bg-[#3d444b] px-3 py-1.5 rounded text-sm font-bold transition">&gt;</button>
                </div>

                <select value={boardTimelineMode} onChange={(e) => setBoardTimelineMode(e.target.value as any)} className="bg-[#2b3035] px-3 py-1.5 rounded text-sm font-bold outline-none cursor-pointer">
                  <option value="week">Tuần</option>
                  <option value="month">Tháng</option>
                </select>

                <select value={boardTimelineGroup} onChange={(e) => setBoardTimelineGroup(e.target.value as any)} className="bg-[#2b3035] px-3 py-1.5 rounded text-sm font-bold outline-none cursor-pointer">
                  <option value="list">Danh sách</option>
                  <option value="label">Nhãn</option>
                </select>
              </div>

              {/* 2. MA TRẬN 2 CHIỀU (CỘT NHÓM BÊN TRÁI + LƯỚI BÊN PHẢI) */}
              <div className="flex-1 flex overflow-hidden">
                 
                 {/* CỘT TRÁI (STICKY GROUP COLUMN) */}
                 <div className="w-64 flex-shrink-0 border-r border-gray-700 bg-[#22272b] flex flex-col z-10 overflow-y-auto scrollbar-none">
                    {/* Header trống góc trên trái */}
                    <div className="h-12 border-b border-gray-700 sticky top-0 bg-[#22272b] z-20"></div>
                    
                    {/* Các Nhóm */}
                    {getTimelineGroups().map(group => {
                      // Tính toán số thẻ Chưa lên lịch cho nhóm này
                      const unscheduledCards = cards.filter(c => !c.isArchived && !c.dueDate && 
                        (boardTimelineGroup === 'list' ? c.listId === group.id : 
                        (group.id === 'none' ? !c.labelColor : c.labelColor === group.color))
                      );

                      return (
                        <div key={group.id} className="h-32 border-b border-gray-700 p-3 flex flex-col justify-center relative">
                           <div className="flex items-center gap-2">
                             {boardTimelineGroup === 'label' && group.color && <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: group.color }}></div>}
                             <h4 className="font-bold text-white text-sm truncate">{group.title}</h4>
                           </div>
                           
                           {/* Nút hiển thị số thẻ Chưa lên lịch */}
                           <button 
                             onClick={(e) => setUnscheduledMenu({ groupId: group.id, x: e.clientX, y: e.clientY })}
                             className="text-left mt-2 text-xs text-blue-400 font-medium hover:underline flex items-center gap-1"
                           >
                             ({unscheduledCards.length}) Chưa lên lịch <span className="text-lg leading-none">+</span>
                           </button>
                        </div>
                      )
                    })}
                 </div>

                 {/* KHU VỰC LƯỚI LỊCH (SCROLL HORIZONTAL & VERTICAL) */}
                 <div className="flex-1 overflow-auto scrollbar-thin bg-[#1d2125]">
                    <div className="min-w-max">
                      
                      {/* Hàng Tiêu đề (Ngày tháng) */}
                      <div className="flex h-12 border-b border-gray-700 sticky top-0 bg-[#1d2125] z-10">
                        {getBoardTimelineDates().map((date, idx) => {
                           const isToday = getFormattedDate(date) === getFormattedDate(new Date());
                           return (
                             <div key={idx} className={`w-40 flex-shrink-0 border-r border-gray-700 flex flex-col items-center justify-center ${isToday ? 'bg-gray-800 bg-opacity-40' : ''}`}>
                               <span className="text-[10px] font-bold text-gray-400 uppercase">{['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][date.getDay()]}</span>
                               <span className={`text-sm font-bold ${isToday ? 'text-blue-400' : 'text-white'}`}>{date.getDate()}</span>
                             </div>
                           )
                        })}
                      </div>

                      {/* Các Hàng Dữ Liệu (Rows) */}
                      {getTimelineGroups().map(group => (
                        <div key={group.id} className="flex h-32 border-b border-gray-700">
                          {getBoardTimelineDates().map((date, idx) => {
                             const dateStr = getFormattedDate(date);
                             const isToday = dateStr === getFormattedDate(new Date());
                             
                             // Lọc thẻ cho đúng Ô Ma Trận này (Đúng Ngày + Đúng Nhóm)
                             const cellCards = cards.filter(c => !c.isArchived && c.dueDate && c.dueDate.startsWith(dateStr) &&
                                (boardTimelineGroup === 'list' ? c.listId === group.id : 
                                (group.id === 'none' ? !c.labelColor : c.labelColor === group.color))
                             );

                             return (
                               <div 
                                 key={idx} 
                                 onDragOver={handleDragOver} 
                                 onDrop={(e) => handleBoardTimelineDrop(e, date, group.id)}
                                 className={`w-40 flex-shrink-0 border-r border-gray-700 p-1.5 flex flex-col gap-1 hover:bg-white hover:bg-opacity-5 transition ${isToday ? 'bg-gray-800 bg-opacity-20' : ''}`}
                               >
                                  {cellCards.map(card => {
                                     const rootCard = cards.find(r => r._id === (card.originalId || card._id)) || card;
                                     return (
                                       <div 
                                         key={card._id} draggable onDragStart={(e) => handleDragStart(e, rootCard._id)} onDragEnd={handleDragEnd} onDoubleClick={() => handleOpenCardDetails(card)}
                                         className={`text-xs p-1.5 rounded truncate cursor-grab shadow-sm flex items-center gap-1 border border-transparent hover:border-gray-500 ${rootCard.isCompleted ? 'bg-gray-700 text-gray-500 line-through' : 'bg-blue-600 text-white font-medium'}`}
                                       >
                                         <span className="w-1.5 h-1.5 rounded-full bg-white opacity-50 flex-shrink-0"></span>
                                         {rootCard.title}
                                       </div>
                                     )
                                  })}
                               </div>
                             )
                          })}
                        </div>
                      ))}

                    </div>
                 </div>
              </div>

              {/* 3. NÚT "+ THÊM" (Dùng chung popover của Table) */}
              <div className="absolute bottom-6 left-68 z-30">
                 <button onClick={() => setShowTableAddMenu(!showTableAddMenu)} className="flex items-center gap-2 bg-[#2b3035] hover:bg-[#3d444b] border border-gray-600 text-gray-300 px-3 py-1.5 rounded-lg transition shadow-xl font-bold text-sm"><span className="text-lg leading-none mb-0.5">+</span> Thêm</button>
                 {showTableAddMenu && (
                   <div className="absolute bottom-full left-0 mb-2 w-48 bg-[#282e33] border border-gray-600 rounded-lg shadow-2xl py-2" onClick={e => e.stopPropagation()}>
                     <button onClick={() => { setShowTableAddCardModal(true); setShowTableAddMenu(false); }} className="w-full text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-white transition">Thẻ</button>
                     <button onClick={() => { setShowTableAddListModal(true); setShowTableAddMenu(false); }} className="w-full text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-white transition">Danh sách</button>
                   </div>
                 )}
              </div>

              {/* 4. POPOVER HIỂN THỊ CÁC THẺ CHƯA LÊN LỊCH */}
              {unscheduledMenu && (
                <div 
                  className="fixed bg-[#282e33] border border-gray-600 rounded-lg shadow-2xl w-64 z-[9999] flex flex-col p-2 max-h-80"
                  style={{ top: unscheduledMenu.y + 10, left: unscheduledMenu.x }}
                  onClick={e => e.stopPropagation()}
                >
                  <div className="flex justify-between items-center mb-2 px-2 pb-2 border-b border-gray-600">
                    <span className="text-xs font-bold text-gray-400">Các thẻ chưa lên lịch</span>
                    <button onClick={() => setUnscheduledMenu(null)} className="text-gray-400 hover:text-white">✕</button>
                  </div>
                  <div className="flex-1 overflow-y-auto scrollbar-thin px-1 flex flex-col gap-1">
                    {cards.filter(c => !c.isArchived && !c.dueDate && 
                        (boardTimelineGroup === 'list' ? c.listId === unscheduledMenu.groupId : 
                        (unscheduledMenu.groupId === 'none' ? !c.labelColor : c.labelColor === unscheduledMenu.groupId))
                    ).map(card => {
                      const rootCard = cards.find(r => r._id === (card.originalId || card._id)) || card;
                      return (
                        <div 
                          key={card._id} draggable onDragStart={(e) => { handleDragStart(e, rootCard._id); setUnscheduledMenu(null); }} onDragEnd={handleDragEnd} onDoubleClick={() => handleOpenCardDetails(card)}
                          className="text-xs p-2 rounded cursor-grab shadow-sm border border-gray-600 hover:border-blue-500 bg-[#22272b] text-gray-200"
                        >
                          {rootCard.title}
                        </div>
                      )
                    })}
                    {cards.filter(c => !c.isArchived && !c.dueDate && (boardTimelineGroup === 'list' ? c.listId === unscheduledMenu.groupId : (unscheduledMenu.groupId === 'none' ? !c.labelColor : c.labelColor === unscheduledMenu.groupId))).length === 0 && (
                      <p className="text-xs text-gray-500 text-center italic py-2">Tuyệt vời! Không có thẻ nào tồn đọng.</p>
                    )}
                  </div>
                </div>
              )}

            </div>
          )}

                </div>
                </div>


        {/* ========================================================= */}
        {/* 4. DIALOG CARD CHI TIẾT (GIỮ NGUYÊN)                      */}
        {/* ========================================================= */}
        {selectedCard && (
           <div className="fixed inset-0 bg-black/60 bg-opacity-60 flex items-start justify-center z-50 pt-20 overflow-y-auto">
             <div className="bg-[#323940] rounded-xl w-[700px] min-h-[400px] p-6 text-gray-200 relative shadow-2xl mb-20">
               <button onClick={() => { setSelectedCard(null); setIsEditingCardTitle(false); setShowLabelPopover(false); setShowChecklistPopover(false); }} className="absolute top-4 right-4 text-xl hover:text-white">✕</button>
               
               <div className="flex items-start gap-3 mb-4">
                  <span className="text-green-500 text-xl mt-1">✔</span>
                  <div className="flex-1">
                    {isEditingCardTitle ? (
                      <input 
                        type="text" autoFocus value={tempCardTitle} onChange={(e) => setTempCardTitle(e.target.value)}
                        onBlur={() => { handleUpdateCardDetails('title', tempCardTitle); setIsEditingCardTitle(false); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') { handleUpdateCardDetails('title', tempCardTitle); setIsEditingCardTitle(false); } }}
                        className="bg-[#22272b] text-white px-2 py-1 outline-none border border-blue-500 rounded text-xl font-bold w-full"
                      />
                    ) : (
                      <h2 className="text-2xl font-bold text-white">{selectedCard.title}</h2>
                    )}
                    
                  </div>
               </div>

                

                <div className="flex flex-wrap gap-2 mb-8 relative">
                  <button onClick={() => setShowChecklistPopover(!showChecklistPopover)} className="bg-[#2b3035] hover:bg-[#3d444b] px-3 py-1.5 rounded text-sm flex items-center gap-2 transition font-medium"><span>☑</span> Việc cần làm</button>
                  <button className="bg-[#2b3035] hover:bg-[#3d444b] px-3 py-1.5 rounded text-sm transition font-medium">👥 Thành viên</button>
                  
                  {/* Nút Ngày (Date) & Popover ĐÃ ĐƯỢC CHÈN VÀO ĐÂY */}
                  <div className="relative">
                    <button onClick={openDatePopover} className="bg-[#2b3035] hover:bg-[#3d444b] w-full text-left px-3 py-1.5 rounded text-sm transition font-medium flex items-center gap-2"><span>🕒</span> Ngày</button>
                    
                    {showDatePopover && (
                      <div className="absolute top-10 left-0 w-[300px] bg-[#282e33] border border-gray-600 p-4 rounded-lg shadow-2xl z-50 cursor-default" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4"><span className="text-sm font-bold text-gray-300 mx-auto">Ngày</span><button onClick={() => setShowDatePopover(false)} className="text-gray-400 hover:text-white absolute right-3">✕</button></div>
                        
                        {/* ======================================= */}
                        {/* BẢNG LỊCH MINI TƯƠNG TÁC ĐƯỢC          */}
                        {/* ======================================= */}
                        <div className="mb-4 bg-[#22272b] p-2 rounded border border-gray-600">
                          {/* Thanh điều hướng Tháng */}
                          <div className="flex justify-between items-center text-gray-300 mb-2 px-1">
                            <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} className="hover:bg-gray-600 w-6 h-6 flex items-center justify-center rounded font-bold">&lt;</button>
                            <span className="font-bold text-sm">Tháng {calendarMonth.getMonth() + 1} {calendarMonth.getFullYear()}</span>
                            <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} className="hover:bg-gray-600 w-6 h-6 flex items-center justify-center rounded font-bold">&gt;</button>
                          </div>

                          {/* Tiêu đề ngày trong tuần */}
                          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-gray-400 mb-1">
                            <div>Th2</div><div>Th3</div><div>Th4</div><div>Th5</div><div>Th6</div><div>Th7</div><div>CN</div>
                          </div>

                          {/* Lưới Lịch */}
                          <div className="grid grid-cols-7 gap-1 text-center text-sm">
                            {(() => {
                              const y = calendarMonth.getFullYear();
                              const m = calendarMonth.getMonth();
                              const firstDay = new Date(y, m, 1).getDay();
                              let startOffset = firstDay === 0 ? 6 : firstDay - 1; // Cho Thứ 2 là đầu tuần
                              const daysInMonth = new Date(y, m + 1, 0).getDate();
                              
                              const grid = [];
                              for (let i = 0; i < startOffset; i++) grid.push(null);
                              for (let i = 1; i <= daysInMonth; i++) grid.push(i);
                              
                              return grid.map((day, idx) => (
                                <div key={idx}>
                                  {day ? (
                                    <button 
                                      onClick={() => {
                                        // Khi bấm vào 1 ngày, nó sẽ tự điền vào ô Ngày hết hạn
                                        const dStr = String(day).padStart(2, '0');
                                        const mStr = String(m + 1).padStart(2, '0');
                                        setDueDateStr(`${dStr}/${mStr}/${y}`);
                                      }}
                                      className={`w-7 h-7 rounded hover:bg-gray-600 flex items-center justify-center transition
                                        ${dueDateStr === `${String(day).padStart(2, '0')}/${String(m + 1).padStart(2, '0')}/${y}` ? 'bg-blue-600 text-white font-bold' : 'text-gray-300'}
                                      `}
                                    >
                                      {day}
                                    </button>
                                  ) : (<div className="w-7 h-7"></div>)}
                                </div>
                              ));
                            })()}
                          </div>
                        </div>
                        {/* ======================================= */}

                        {/* Ngày Bắt đầu */}
                        <p className="text-xs font-bold text-gray-400 mb-1">Ngày bắt đầu</p>
                        <div className="flex items-center gap-2 mb-3">
                          <input type="checkbox" checked={isStartDateActive} onChange={(e) => setIsStartDateActive(e.target.checked)} className="w-4 h-4 cursor-pointer" />
                          <input 
                            type="text" placeholder="DD/MM/YYYY" 
                            value={startDateStr} onChange={(e) => handleDateMask(e.target.value, setStartDateStr)}
                            disabled={!isStartDateActive}
                            className={`w-24 p-1.5 rounded text-sm outline-none border focus:border-blue-500 transition ${isStartDateActive ? 'bg-[#22272b] text-white border-gray-600' : 'bg-transparent text-gray-500 border-transparent cursor-not-allowed'}`} 
                          />
                        </div>

                        {/* Ngày Hết hạn */}
                        <p className="text-xs font-bold text-gray-400 mb-1">Ngày hết hạn</p>
                        <div className="flex items-center gap-2 mb-3">
                          <input type="checkbox" checked={true} disabled className="w-4 h-4 cursor-not-allowed opacity-50" />
                          <input type="text" placeholder="DD/MM/YYYY" value={dueDateStr} onChange={(e) => handleDateMask(e.target.value, setDueDateStr)} className="w-24 bg-[#22272b] p-1.5 rounded text-sm text-white outline-none border border-gray-600 focus:border-blue-500" />
                          <input type="time" value={dueTimeStr} onChange={(e) => setDueTimeStr(e.target.value)} className="w-20 bg-[#22272b] p-1.5 rounded text-sm text-white outline-none border border-gray-600 focus:border-blue-500" />
                        </div>

                        {/* Định kỳ */}
                        <p className="text-xs font-bold text-gray-400 mb-1">Định kỳ</p>
                        <select value={repeatMode} onChange={(e) => setRepeatMode(e.target.value)} className="w-full bg-[#22272b] border border-gray-600 rounded p-1.5 text-sm text-white mb-3 outline-none focus:border-blue-500">
                          <option value="none">Không bao giờ</option>
                          <option value="daily">Hàng ngày</option>
                          <option value="weekdays">Từ thứ Hai đến thứ Sáu</option>
                          <option value="weekly">Hàng tuần</option>
                        </select>

                        {/* Nhắc nhở */}
                        <p className="text-xs font-bold text-gray-400 mb-1">Thiết lập Nhắc nhở</p>
                        <select value={reminder} onChange={(e) => setReminder(e.target.value)} className="w-full bg-[#22272b] border border-gray-600 rounded p-1.5 text-sm text-white mb-4 outline-none focus:border-blue-500">
                          <option value="at_time">Vào thời điểm ngày hết hạn</option>
                          <option value="5_min">5 Phút trước</option>
                          <option value="1_day">1 Ngày trước</option>
                        </select>
                        
                        <p className="text-[11px] text-gray-500 mb-4 leading-tight">Nhắc nhở sẽ được gửi đến tất cả các thành viên và người theo dõi thẻ này.</p>

                        <div className="flex flex-col gap-2 mt-2">
                          <button onClick={handleSaveDates} className="w-full bg-blue-600 hover:bg-blue-700 py-1.5 rounded text-sm font-bold text-white transition">Lưu</button>
                          <button onClick={handleRemoveDates} className="w-full bg-[#3d444b] hover:bg-gray-600 py-1.5 rounded text-sm font-bold text-gray-300 transition">Gỡ bỏ</button>
                        </div>
                      </div>
                    )}
                  </div>
                  {/* KẾT THÚC KHỐI NGÀY */}

                  {/* Nút Đính kèm & Popover */}
                  <div className="relative">
                    <button onClick={() => setShowAttachmentPopover(!showAttachmentPopover)} className="bg-[#2b3035] hover:bg-[#3d444b] w-full text-left px-3 py-1.5 rounded text-sm transition font-medium flex items-center gap-2"><span>📎</span> Đính kèm</button>
                    
                    {showAttachmentPopover && (
                      <div className="absolute top-10 left-0 w-80 bg-[#282e33] border border-gray-600 p-4 rounded-lg shadow-2xl z-50 cursor-default" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4"><span className="text-sm font-bold text-gray-300 mx-auto">Đính kèm</span><button onClick={() => setShowAttachmentPopover(false)} className="text-gray-400 hover:text-white absolute right-3">✕</button></div>
                        
                        <p className="text-xs font-bold text-gray-400 mb-2">Đính kèm tệp từ máy tính (Tối đa 5MB)</p>
                        <label className="block w-full bg-[#3d444b] hover:bg-gray-600 text-center py-2 rounded cursor-pointer text-sm font-bold mb-4 transition">
                          Chọn tệp
                          <input type="file" className="hidden" onChange={handleFileUpload} />
                        </label>
                        
                        <hr className="border-gray-600 mb-4" />
                        
                        <p className="text-xs font-bold text-gray-400 mb-2">Tìm kiếm hoặc dán liên kết</p>
                        <input type="text" placeholder="Dán liên kết bất kỳ..." value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className="w-full bg-[#22272b] border border-blue-500 rounded p-2 text-sm mb-3 outline-none" />
                        
                        <p className="text-xs font-bold text-gray-400 mb-2">Văn bản hiển thị (không bắt buộc)</p>
                        <input type="text" placeholder="Văn bản cần hiển thị" value={linkText} onChange={(e) => setLinkText(e.target.value)} className="w-full bg-[#22272b] border border-gray-600 rounded p-2 text-sm mb-3 outline-none focus:border-blue-500" />
                        
                        <div className="flex justify-end gap-2 mt-2">
                          <button onClick={() => setShowAttachmentPopover(false)} className="px-3 py-1.5 text-sm hover:bg-gray-700 rounded">Hủy</button>
                          <button onClick={handleAddLinkAttachment} className="bg-blue-600 hover:bg-blue-700 px-4 py-1.5 rounded text-sm font-bold">Chèn</button>
                        </div>
                      </div>
                    )}
                  </div>

                  <button onClick={() => setShowLabelPopover(!showLabelPopover)} className="bg-[#2b3035] hover:bg-[#3d444b] px-3 py-1.5 rounded text-sm transition font-medium">🏷️ Nhãn</button>
                  <button onClick={() => { setTempCardTitle(selectedCard.title); setIsEditingCardTitle(true); }} className="bg-[#2b3035] hover:bg-[#3d444b] px-3 py-1.5 rounded text-sm transition font-medium">✏️ Đổi tên</button>
                  
                  {showChecklistPopover && (
                    <div className="absolute top-10 left-0 w-64 bg-[#282e33] border border-gray-600 p-3 rounded-lg shadow-xl z-10 cursor-default" onClick={e => e.stopPropagation()}>
                      <div className="flex justify-between items-center mb-3"><span className="text-xs font-bold text-gray-400">Thêm việc cần làm</span><button onClick={() => setShowChecklistPopover(false)} className="hover:text-white">✕</button></div>
                      <input type="text" value={newChecklistTitle} onChange={(e) => setNewChecklistTitle(e.target.value)} autoFocus className="w-full bg-[#22272b] border border-blue-500 rounded p-1.5 text-sm mb-3" />
                      <button onClick={addChecklistToCard} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm w-full">Thêm</button>
                    </div>
                  )}

                  {showLabelPopover && (
                    <div className="absolute top-10 left-[250px] w-64 bg-[#282e33] border border-gray-600 p-3 rounded-lg shadow-xl z-10 cursor-default" onClick={e => e.stopPropagation()}>
                      <div className="flex justify-between items-center mb-3"><span className="text-xs font-bold text-gray-400">Nhãn</span><button onClick={() => setShowLabelPopover(false)} className="hover:text-white">✕</button></div>
                      <div className="flex flex-col gap-2">
                        {['#216e4e', '#7f5f01', '#a54800', '#ae2e24', '#5e4db2', '#0055cc'].map(color => (
                          <div key={color} onClick={() => { handleUpdateCardDetails('labelColor', color); setShowLabelPopover(false); }} className="h-8 rounded cursor-pointer hover:opacity-80 transition" style={{ backgroundColor: color }}></div>
                        ))}
                        <button onClick={() => { handleUpdateCardDetails('labelColor', ''); setShowLabelPopover(false); }} className="mt-2 bg-[#2b3035] hover:bg-[#3d444b] py-1.5 rounded text-xs text-gray-300">Xóa nhãn</button>
                      </div>
                    </div>
                  )}

                  <button onClick={() => { handleUpdateCardDetails('isArchived', true); setSelectedCard(null); }} className="bg-[#2b3035] hover:bg-red-900 hover:text-white px-3 py-1.5 rounded text-sm transition font-medium flex items-center gap-2"><span>📦</span> Lưu trữ</button>
               </div>
                  
                  {/* ==================================================== */}
               {/* KHU VỰC NHÃN & NGÀY HẾT HẠN ĐƯỢC ĐẶT CẠNH NHAU Ở ĐÂY */}
               {/* ==================================================== */}
               {(selectedCard.labelColor || selectedCard.dueDate) && (
                 <div className="flex flex-wrap gap-6 mb-6 ml-8">
                   
                   {/* 1. HIỂN THỊ NHÃN */}
                   {selectedCard.labelColor && (
                     <div>
                       <p className="text-xs font-bold text-gray-400 mb-1.5">Nhãn</p>
                       <div className="w-12 h-8 rounded flex items-center justify-center cursor-pointer hover:opacity-80 transition" style={{ backgroundColor: selectedCard.labelColor }}></div>
                     </div>
                   )}
                   
                   {/* 2. HIỂN THỊ NGÀY HẾT HẠN */}
                   {selectedCard.dueDate && (
                     <div>
                       <p className="text-xs font-bold text-gray-400 mb-1.5">Ngày hết hạn</p>
                       <div className="flex items-center gap-2">
                         <input type="checkbox" checked={selectedCard.isCompleted} onChange={() => toggleMainCardComplete(selectedCard)} className="w-4 h-4 cursor-pointer" />
                         <div className="bg-[#22272b] hover:bg-[#3d444b] cursor-pointer px-3 py-1.5 rounded text-sm font-bold text-gray-200 flex items-center gap-2 transition" onClick={openDatePopover}>
                           {formatDisplayDate(selectedCard)}
                           
                           {/* Nhãn dán trạng thái */}
                           {getDueDateStatus(selectedCard) === 'overdue' && <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded uppercase">Quá hạn</span>}
                           {getDueDateStatus(selectedCard) === 'due_soon' && <span className="bg-yellow-600 text-white text-[10px] px-1.5 py-0.5 rounded uppercase">Sắp hạn</span>}
                           {getDueDateStatus(selectedCard) === 'completed' && <span className="bg-green-600 text-white text-[10px] px-1.5 py-0.5 rounded uppercase">Hoàn tất</span>}
                           
                           <span className="text-gray-400 ml-1">⌄</span>
                         </div>
                       </div>
                     </div>
                   )}

                 </div>
               )}

               <div className="mb-8">
                  <h3 className="font-bold text-white flex items-center gap-2 mb-3"><span>≡</span> Mô tả</h3>
                  <textarea placeholder="Thêm mô tả chi tiết hơn..." defaultValue={selectedCard.description || ''} onBlur={(e) => handleUpdateCardDetails('description', e.target.value)} className="w-full bg-[#22272b] hover:bg-[#2b3035] p-3 rounded-lg text-sm border border-transparent focus:border-blue-500 focus:bg-[#22272b] outline-none min-h-[100px] transition resize-y" />
               </div>
                              
                {/* --- KHU VỰC HIỂN THỊ ĐÍNH KÈM --- */}
                  {selectedCard.attachments && selectedCard.attachments.length > 0 && (
                    <div className="mb-8">
                      <h3 className="font-bold text-white flex items-center gap-2 mb-4 text-lg"><span>📎</span> Các tập tin đính kèm</h3>
                      
                      <div className="space-y-3">
                        {selectedCard.attachments.map(attach => (
                          <div key={attach.id} className="flex items-start gap-4 hover:bg-[#282e33] p-2 rounded transition relative group">
                            {/* Icon */}
                            <div className="w-16 h-12 bg-gray-700 rounded flex items-center justify-center text-2xl flex-shrink-0 font-bold text-gray-400">
                              {attach.type === 'link' ? '🔗' : '📄'}
                            </div>
                            
                            <div className="flex-1 overflow-hidden">
                              {/* NẾU LÀ LINK: Chữ màu xanh, gạch dưới, bấm vào mở Tab mới */}
                              {attach.type === 'link' ? (
                                <a 
                                  href={attach.url} target="_blank" rel="noopener noreferrer" 
                                  className="font-bold text-blue-400 hover:text-blue-300 underline text-sm block truncate"
                                >
                                  {attach.displayText}
                                </a>
                              ) : (
                              /* NẾU LÀ FILE: Chữ thường màu trắng */
                                <p className="font-bold text-gray-200 text-sm truncate">{attach.displayText}</p>
                              )}
                              
                              <div className="flex gap-3 text-xs text-gray-400 mt-1">
                                <span>{new Date(attach.addedAt).toLocaleDateString('vi-VN')}</span>
                                <span>•</span>
                                <span className="font-bold">{attach.type === 'link' ? 'Liên kết' : 'Tệp tin'}</span>
                              </div>
                            </div>

                            {/* Nút 3 chấm & Menu */}
                            {/* THÊM e.stopPropagation() VÀO SỰ KIỆN CLICK */}
                            <button onClick={(e) => { e.stopPropagation(); setActiveAttachMenuId(activeAttachMenuId === attach.id ? null : attach.id); }} className="opacity-0 group-hover:opacity-100 bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded text-white transition">•••</button>
                            
                            {activeAttachMenuId === attach.id && (
                              <div className="absolute top-10 right-0 w-48 bg-[#282e33] border border-gray-600 py-2 rounded-lg shadow-2xl z-20 flex flex-col">
                                
                                {/* Lựa chọn 1: Dành cho Link (Sao chép) */}
                                {attach.type === 'link' && (
                                  <button onClick={() => handleCopyLink(attach.url)} className="text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-gray-300">Sao chép liên kết</button>
                                )}

                                {/* Lựa chọn chung: Sửa tên */}
                                <button onClick={() => { setEditingAttachId(attach.id); setEditAttachText(attach.displayText); setActiveAttachMenuId(null); }} className="text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-gray-300">Sửa tên hiển thị</button>
                                
                                {/* Lựa chọn 2: Dành cho File (Xem & Tải xuống) */}
                                {attach.type === 'file' && (
                                  <>
                                {/* ĐỔI THẺ <a> THÀNH <button> VÀ GỌI HÀM VỪA TẠO */}
                                <button onClick={() => handleViewAttachment(attach.url)} className="text-left w-full px-4 py-2 hover:bg-[#3d444b] text-sm text-gray-300 block">Xem tệp</button>  
                                  <a href={attach.url} download={attach.displayText} className="text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-gray-300 block">Tải xuống</a>
                                  </>
                                )}
                                
                                {/* Lựa chọn chung: Xóa */}
                                <button onClick={() => handleRemoveAttachment(attach.id)} className="text-left px-4 py-2 hover:bg-red-900 hover:text-white text-sm text-red-400 mt-1 border-t border-gray-600">Loại bỏ</button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Input Sửa tên hiển thị */}
                      {editingAttachId && (
                        <div className="mt-4 p-3 bg-[#101204] border border-gray-600 rounded">
                          <p className="text-xs font-bold text-gray-400 mb-1">Chỉnh sửa tên hiển thị</p>
                          <input type="text" autoFocus value={editAttachText} onChange={(e) => setEditAttachText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleRenameAttachment()} className="w-full bg-[#22272b] p-2 rounded text-sm border border-blue-500 mb-2 outline-none text-white" />
                          <div className="flex gap-2">
                            <button onClick={handleRenameAttachment} className="bg-blue-600 hover:bg-blue-700 px-3 py-1 text-sm font-bold rounded text-white">Lưu</button>
                            <button onClick={() => setEditingAttachId(null)} className="px-3 py-1 text-sm hover:bg-gray-700 rounded text-gray-300">Hủy</button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

               <div className="flex-1">
                 {selectedCard.checklists?.map(checklist => {
                   const total = checklist.items.length;
                   const completed = checklist.items.filter(i => i.isCompleted).length;
                   const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

                   return (
                     <div key={checklist.id} className="mb-6">
                       <h3 className="font-bold text-white flex items-center gap-2 mb-2">☑ {checklist.title}</h3>
                       <div className="flex items-center gap-3 mb-3 text-xs">
                         <span>{percent}%</span>
                         <div className="flex-1 bg-gray-600 h-2 rounded-full overflow-hidden"><div className={`h-full transition-all duration-300 ${percent === 100 ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: `${percent}%` }}></div></div>
                       </div>
                       <div className="space-y-2 mb-2">
                         {checklist.items.map(item => (
                           <div key={item.id} className="flex items-center gap-3 hover:bg-[#282e33] p-1 rounded">
                             <input type="checkbox" checked={item.isCompleted} onChange={() => toggleChecklistItem(checklist.id, item.id)} className="w-4 h-4 rounded cursor-pointer" />
                             <span className={item.isCompleted ? 'line-through text-gray-500' : ''}>{item.text}</span>
                           </div>
                         ))}
                       </div>
                       <input type="text" placeholder="Thêm một mục..." onKeyDown={(e) => { if (e.key === 'Enter') { addChecklistItem(checklist.id, (e.target as HTMLInputElement).value); (e.target as HTMLInputElement).value = ''; } }} className="bg-[#22272b] p-2 text-sm rounded w-full border border-gray-600 focus:border-blue-500" />
                     </div>
                   )
                 })}
               </div>

             </div>
           </div>
        )}

        {/* ========================================================= */}
        {/* CÁC MODAL CỦA DẠNG BẢNG (TABLE VIEW)                      */}
        {/* ========================================================= */}
        
        {/* Modal Thêm Danh Sách */}
        {showTableAddListModal && (
          <div className="fixed inset-0 bg-black/60 bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-[#282e33] border border-gray-600 rounded-xl p-5 w-[350px] shadow-2xl relative">
              <button onClick={() => setShowTableAddListModal(false)} className="absolute top-3 right-4 text-gray-400 hover:text-white">✕</button>
              <h3 className="text-white font-bold mb-4 text-center">Thêm danh sách</h3>
              
              <label className="text-xs font-bold text-gray-400 mb-1 block">Tên</label>
              <input type="text" autoFocus placeholder="Nhập tên danh sách..." value={tableNewListTitle} onChange={e => setTableNewListTitle(e.target.value)} className="w-full bg-[#22272b] border border-blue-500 rounded p-2 text-sm text-white mb-4 outline-none" />

              <button onClick={handleTableAddList} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded transition">Thêm danh sách</button>
            </div>
          </div>
        )}

        {/* Modal Thêm Thẻ */}
        {showTableAddCardModal && (
          <div className="fixed inset-0 bg-black/60 bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-[#282e33] border border-gray-600 rounded-xl p-5 w-[450px] shadow-2xl relative">
              <button onClick={() => setShowTableAddCardModal(false)} className="absolute top-3 right-4 text-gray-400 hover:text-white">✕</button>
              <h3 className="text-white font-bold mb-4 text-center">Thêm thẻ</h3>
              
              <label className="text-xs font-bold text-gray-400 mb-1 block">Tên</label>
              <input type="text" autoFocus placeholder="Nhập tên cho thẻ này..." value={tableNewCardTitle} onChange={e => setTableNewCardTitle(e.target.value)} className="w-full bg-[#22272b] border border-blue-500 rounded p-2 text-sm text-white mb-4 outline-none" />
              
              <label className="text-xs font-bold text-gray-400 mb-1 block">Danh sách đích</label>
              <select value={tableNewCardListId} onChange={e => setTableNewCardListId(e.target.value)} className="w-full bg-[#22272b] border border-gray-600 rounded p-2 text-sm text-white mb-6 outline-none">
                <option value="" disabled className="text-gray-500">Chọn danh sách...</option>
                <option value="inbox">Hộp thư đến</option>
                {customLists.map(l => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
              </select>

              <button onClick={handleTableAddCard} disabled={!tableNewCardListId || !tableNewCardTitle} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-2 rounded transition">Thêm thẻ</button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 5. MENU CHUỘT PHẢI (QUICK EDIT) NỔI TRÊN CÙNG               */}
        {/* ========================================================= */}
        {contextMenu && (
          <div
            className="fixed z-[9999] bg-[#282e33] border border-gray-600 rounded-lg shadow-2xl w-56 py-2 flex flex-col cursor-default"
            style={{ top: contextMenu.y, left: contextMenu.x }}
            onClick={e => e.stopPropagation()}
            onContextMenu={e => e.preventDefault()}
          >
            {/* TRẠNG THÁI 1: MENU CHÍNH */}
            {contextMenu.mode === 'main' && (
              <>
                <button onClick={() => { setInlineEditCardId(contextMenu.card._id); setContextMenu(null); }} className="text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-gray-300 flex items-center gap-3 transition"><span>✏️</span> Thay đổi tên thẻ</button>
                <button onClick={() => setContextMenu({ ...contextMenu, mode: 'label' })} className="text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-gray-300 flex items-center gap-3 transition"><span>🏷️</span> Thêm nhãn màu</button>
                <button onClick={() => { setSelectedCard(contextMenu.card); setTimeout(() => openDatePopover(), 50); setContextMenu(null); }} className="text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-gray-300 flex items-center gap-3 transition"><span>🕒</span> Thêm ngày tháng</button>
                
                <button onClick={() => { 
                  setContextMenu({ ...contextMenu, mode: 'move' }); 
                  setMoveDestBoard(activeBoard?._id || ''); 
                  setMoveDestList(contextMenu.card.listId); 
                  setMoveToInbox(false);
                }} className="text-left px-4 py-2 hover:bg-[#3d444b] text-sm text-gray-300 flex items-center gap-3 transition"><span>→</span> Di chuyển</button>

                <button onClick={() => { updateSpecificCard(contextMenu.card._id, 'isArchived', true); setContextMenu(null); }} className="text-left px-4 py-2 hover:bg-red-900 hover:text-white text-sm text-red-400 mt-1 border-t border-gray-600 flex items-center gap-3 transition"><span>📦</span> Lưu trữ thẻ</button>
              </>
            )}

            {/* TRẠNG THÁI 2: MENU CHỌN NHÃN */}
            {contextMenu.mode === 'label' && (
              <>
                <div className="flex justify-between items-center mb-2 px-4 pb-2 border-b border-gray-600">
                  <span className="text-xs font-bold text-gray-400">Chọn Nhãn</span>
                  <button onClick={() => setContextMenu({ ...contextMenu, mode: 'main' })} className="text-gray-400 hover:text-white text-xs">🔙</button>
                </div>
                <div className="flex flex-col gap-2 px-4">
                  {['#216e4e', '#7f5f01', '#a54800', '#ae2e24', '#5e4db2', '#0055cc'].map(color => (
                    <div key={color} onClick={() => { updateSpecificCard(contextMenu.card._id, 'labelColor', color); setContextMenu(null); }} className="h-8 rounded cursor-pointer hover:opacity-80 transition" style={{ backgroundColor: color }}></div>
                  ))}
                  <button onClick={() => { updateSpecificCard(contextMenu.card._id, 'labelColor', ''); setContextMenu(null); }} className="mt-1 bg-[#3d444b] hover:bg-gray-600 py-1.5 rounded text-xs text-gray-300 font-bold transition">Xóa nhãn</button>
                </div>
              </>
            )}

            {/* TRẠNG THÁI 3: MENU DI CHUYỂN */}
            {contextMenu.mode === 'move' && (
              <>
                <div className="flex justify-between items-center mb-2 px-4 pb-2 border-b border-gray-600">
                  <span className="text-xs font-bold text-gray-400">Di chuyển thẻ</span>
                  <button onClick={() => setContextMenu({ ...contextMenu, mode: 'main' })} className="text-gray-400 hover:text-white text-xs">🔙</button>
                </div>
                
                <div className="px-4 pb-2 flex flex-col gap-3">
                  {/* Tùy chọn Hộp thư đến */}
                  <label className="flex items-center gap-2 cursor-pointer mt-1 hover:bg-[#3d444b] p-1.5 rounded -mx-1.5 transition">
                    <input 
                      type="checkbox" 
                      checked={moveToInbox} 
                      onChange={(e) => setMoveToInbox(e.target.checked)} 
                      className="w-4 h-4 rounded cursor-pointer accent-blue-600" 
                    />
                    <span className="text-sm font-bold text-gray-200">Hộp thư đến</span>
                  </label>

                  <div className="text-xs font-bold text-gray-400 mt-2">Chọn đích đến</div>

                  {/* Chọn Bảng */}
                  <div className={`flex flex-col bg-[#3d444b] p-2 rounded transition ${moveToInbox ? 'opacity-50 pointer-events-none' : ''}`}>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Bảng</span>
                    <select 
                      value={moveDestBoard} 
                      onChange={(e) => setMoveDestBoard(e.target.value)} 
                      className="bg-transparent text-sm text-white font-bold outline-none cursor-pointer w-full mt-1 appearance-none"
                      disabled={moveToInbox}
                    >
                      {/* Lặp qua danh sách tất cả các bảng (giả sử state của bạn tên là boards) */}
                      {/* ĐÃ SỬA: Thêm class bg-[#282e33] vào option để hết bị nền trắng */}
                      {boards.map(board => (
                        <option key={board._id} value={board._id} className="bg-[#282e33] text-white">
                          {board.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Chọn Danh sách */}
                  <div className={`flex flex-col bg-[#3d444b] p-2 rounded transition ${moveToInbox ? 'opacity-50 pointer-events-none' : ''}`}>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Danh sách</span>
                    <select 
                      value={moveDestList} 
                      onChange={(e) => setMoveDestList(e.target.value)} 
                      className="bg-transparent text-sm text-white font-bold outline-none cursor-pointer w-full mt-1 appearance-none"
                      disabled={moveToInbox}
                    >
                      {/* ĐÃ SỬA: Thêm class bg-[#282e33] vào tất cả option */}
                      <option value="" disabled className="bg-[#282e33] text-gray-400">Chọn danh sách...</option>
                      {customLists.map(list => (
                        <option key={list.id} value={list.id} className="bg-[#282e33] text-white">
                          {list.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button 
                    onClick={handleMoveCardSubmit} 
                    disabled={!moveToInbox && !moveDestList} 
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-400 text-white font-bold py-1.5 rounded text-sm mt-2 transition"
                  >
                    Di chuyển
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        
      </div>
      
      
    );
    
  }

  return null;
}