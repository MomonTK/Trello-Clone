# Trello Clone Workspace

A full-stack task management platform inspired by Trello. It features an interactive drag-and-drop interface, multiple dynamic views (Kanban, Table, Calendar, Timeline), and real-time state synchronization.

## Demo & Overview

[![Xem Video Demo](https://www.youtube.com/watch?v=ID_VIDEO_CUA_BAN)](https://youtu.be/QhRYQTM8NH4)
*(Click vào ảnh để xem video demo)*


## Key Features & Views

The application provides a "Single Source of Truth" architecture, allowing users to visualize and manage the same data across 4 distinct views:

### 1. Kanban Board (Default View)
Interactive columns with smooth drag-and-drop for both cards and lists.

![Kanban View](./folderREADME/DangDS.png)

### 2. Table View
A clean, spreadsheet-like interface for managing tasks quickly with right-click context menus.

![Table View](./folderREADME/dangtablexep.png)

### 3. Calendar View
Automatically maps tasks to a monthly/weekly grid based on their due dates. Drag cards across days to instantly update deadlines.

![Calendar View](./folderREADME/danglich.png)

### 4. Timeline Matrix View
A complex 2D matrix organizing tasks by time (columns) and categories/labels (rows). Features an "Unscheduled" inbox for assigning pending tasks.

![Timeline View](./folderREADME/danglichtrinh.png)

---

## Tech Stack

**Frontend:**
* React (with Hooks & Custom Context)
* TypeScript
* Tailwind CSS (for highly customizable UI)
* Vite (Build tool)

**Backend:**
* Node.js & Express.js (RESTful APIs)
* MongoDB (NoSQL Database)

---

## Getting Started (Run on Local)

To get a local copy up and running, follow these simple steps.

### Prerequisites
* Node.js installed
* MongoDB running locally or a MongoDB Atlas URI

### Installation

1. Clone the repo:
   ```sh
   git clone [https://github.com/ten-github-cua-ban/trello-clone.git](https://github.com/ten-github-cua-ban/trello-clone.git)

2. Install NPM packages for both Frontend and Backend:
   cd backend
   npm install

   cd ../frontend
   npm install

3. Set up environment variables in backend/.env:
   MONGODB_URI=your_mongodb_connection_string
   PORT=5000

4. Start the development servers:
   # Terminal 1 (Backend)
   cd backend
   npm run dev

   # Terminal 2 (Frontend)
   cd frontend
   npm run dev