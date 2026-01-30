# Task Management Web Application

A simple full-stack Task Management app with a responsive frontend (HTML, CSS, JavaScript), a REST API backend (Node.js + Express), and persistent storage (MongoDB).

## Assignment Requirements Checklist

| Requirement | Status |
| ----------- | ------ |
| **Frontend** | |
| Responsive UI (HTML, CSS, JavaScript) | ✅ |
| Task list page | ✅ |
| Add task form | ✅ |
| Task fields: Title, Description, Status | ✅ |
| **Backend** | |
| REST API (Node.js + Express) | ✅ |
| CRUD operations for tasks | ✅ |
| **Database** | |
| MongoDB | ✅ |
| Persistent data storage | ✅ |

## Features

- **Create** tasks with Title, Description, and Status
- **View** all tasks in a responsive list
- **Update** tasks (edit and change status)
- **Delete** tasks with confirmation
- **Status** options: To Do, In Progress, Done

## Tech Stack

| Layer    | Technology        |
| -------- | ----------------- |
| Frontend | HTML, CSS, JavaScript (vanilla) |
| Backend  | Node.js, Express  |
| Database | MongoDB (Mongoose) |

## Prerequisites

- **Node.js** (v18 or later recommended)
- **MongoDB** (local instance or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free tier)

## Setup Instructions

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd task
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment (optional)

Create a `.env` file in the `backend` folder (or copy from `.env.example`):

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/taskmanager
```

- **Local MongoDB:** Use `mongodb://localhost:27017/taskmanager` (default).
- **MongoDB Atlas:** Use your connection string, e.g.  
  `MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/taskmanager?retryWrites=true&w=majority`

### 4. Start the server

From the `backend` directory:

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

The API runs at **http://localhost:3000**. The same server serves the frontend at **http://localhost:3000** (root).

### 5. Open the app

In your browser, go to:

**http://localhost:3000**

You should see the Task Manager UI. Ensure MongoDB is running (or Atlas is reachable) so tasks are stored.

## API Endpoints

| Method | Endpoint       | Description        |
| ------ | ----------------- | ------------------ |
| GET    | `/api/tasks`      | List all tasks     |
| GET    | `/api/tasks/:id`  | Get one task       |
| POST   | `/api/tasks`      | Create a task      |
| PUT    | `/api/tasks/:id`  | Update a task      |
| DELETE | `/api/tasks/:id`  | Delete a task      |

**Task payload (POST/PUT):**

```json
{
  "title": "Task title",
  "description": "Optional description",
  "status": "todo | in-progress | done"
}
```

## Project Structure

```
task/
├── backend/
│   ├── config/
│   │   └── db.js          # MongoDB connection
│   ├── models/
│   │   └── Task.js        # Task schema
│   ├── routes/
│   │   └── tasks.js       # CRUD routes
│   ├── server.js          # Express app & static frontend
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── README.md
└── .gitignore
```

## Running frontend only (e.g. different port)

If you run the frontend separately (e.g. with Live Server or another static server), set the API base URL in `frontend/js/app.js`:

```js
const API_BASE = 'http://localhost:3000/api';
```

Ensure the backend is running on that URL and CORS is enabled (it is by default).

## License

MIT
