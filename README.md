# Ethara - Project & Task Management Platform

Ethara is a full-stack project and task management application built with role-based access control (RBAC), real-time messaging, and a modern responsive UI. It enables teams to organize projects, manage tasks with priorities and statuses, and communicate in real-time through project-specific chat rooms.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [RBAC & Permissions](#rbac--permissions)
- [Rate Limiting](#rate-limiting)
- [Deployment](#deployment)
- [License](#license)

---

## Features

### Authentication & Authorization
- JWT-based authentication with secure password hashing (bcrypt)
- Role-Based Access Control (RBAC) with two roles: **Admin** and **Member**
- Route-level and API-level permission enforcement

### Project Management
- Create, read, update, and delete projects
- Assign multiple members to projects
- Admin-only project creation and deletion
- Members can only view projects they are assigned to

### Task Management
- Full CRUD operations for tasks within projects
- Task properties: title, description, due date, priority (low/medium/high), status (todo/in-progress/completed)
- Assign tasks to specific team members
- Members can update only the status of tasks assigned to them
- Filter tasks by project, status, or assignee

### Real-Time Chat
- Project-specific chat rooms using Socket.IO
- Persistent message storage in MongoDB
- Typing indicators ("user is typing...")
- Only project members can access the chat

### Security & Performance
- Express rate limiting on authentication and resource creation endpoints
- CORS configured for cross-origin frontend communication
- Zod schema validation on all API inputs
- Centralized error handling middleware

---

## Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js** | Runtime environment |
| **Express.js** | Web framework |
| **MongoDB + Mongoose** | NoSQL database & ODM |
| **Socket.IO** | Real-time bidirectional communication |
| **JWT (jsonwebtoken)** | Authentication tokens |
| **bcryptjs** | Password hashing |
| **Zod** | Schema validation |
| **express-rate-limit** | API rate limiting |
| **CORS** | Cross-origin resource sharing |

### Frontend
| Technology | Purpose |
|------------|---------|
| **Next.js 16** | React framework with App Router |
| **React 19** | UI library |
| **TypeScript** | Type safety |
| **Tailwind CSS v4** | Utility-first styling |
| **Zustand** | Lightweight state management |
| **Socket.IO Client** | Real-time chat connection |
| **Axios** | HTTP client |
| **Lucide React** | Icon library |

---

## Architecture Overview

```
+------------------+        REST API        +------------------+
|                  | <--------------------> |                  |
|   Next.js App    |      Socket.IO         |  Express Server  |
|   (Frontend)     | <--------------------> |   (Backend)      |
|                  |                        |                  |
+------------------+                        +--------+---------+
                                                     |
                                            +--------+---------+
                                            |                  |
                                            |    MongoDB       |
                                            |   (Database)     |
                                            |                  |
                                            +------------------+
```

### Communication Flow
1. **REST API**: The frontend communicates with the backend via HTTP requests (Axios) for CRUD operations.
2. **Socket.IO**: A persistent WebSocket connection handles real-time chat messages, room joins/leaves, and typing indicators.
3. **JWT Authentication**: Every API request (except register/login) includes a Bearer token for identity verification.
4. **RBAC Middleware**: After authentication, role-based middleware restricts access to admin-only endpoints.

---

## Project Structure

```
ethara-assignment/
├── task/
│   ├── backend/                          # Express API Server
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   ├── corsOrigins.js        # CORS origin configuration
│   │   │   │   └── db.js                 # MongoDB connection setup
│   │   │   ├── controllers/
│   │   │   │   ├── auth.controller.js    # Auth logic (register, login, me)
│   │   │   │   ├── project.controller.js # Project CRUD operations
│   │   │   │   ├── task.controller.js    # Task CRUD operations
│   │   │   │   └── message.controller.js # Message retrieval
│   │   │   ├── middleware/
│   │   │   │   ├── auth.middleware.js    # JWT verification
│   │   │   │   ├── rbac.middleware.js    # Role-based access control
│   │   │   │   └── rateLimit.middleware.js # Rate limiters
│   │   │   ├── models/
│   │   │   │   ├── user.model.js         # User schema
│   │   │   │   ├── project.model.js      # Project schema
│   │   │   │   ├── task.model.js         # Task schema
│   │   │   │   └── message.model.js      # Message schema
│   │   │   ├── routes/
│   │   │   │   ├── auth.routes.js        # Auth endpoints
│   │   │   │   ├── project.routes.js     # Project endpoints
│   │   │   │   ├── task.routes.js        # Task endpoints
│   │   │   │   └── message.routes.js     # Message endpoints
│   │   │   ├── sockets/
│   │   │   │   └── chat.socket.js        # Socket.IO chat handler
│   │   │   └── app.js                    # Express app configuration
│   │   ├── server.js                     # Server entry point
│   │   ├── .env.example                  # Backend env template
│   │   ├── package.json
│   │   └── README.md
│   │
│   └── frontend/                         # Next.js Application
│       ├── src/
│       │   ├── app/                      # Next.js App Router
│       │   │   ├── page.tsx              # Landing page
│       │   │   ├── layout.tsx            # Root layout
│       │   │   ├── login/page.tsx        # Login page
│       │   │   ├── signup/page.tsx       # Signup page
│       │   │   ├── dashboard/page.tsx    # Dashboard
│       │   │   └── project/
│       │   │       └── [id]/
│       │   │           ├── page.tsx      # Project detail
│       │   │           ├── tasks/page.tsx # Task board
│       │   │           └── chat/page.tsx # Project chat
│       │   ├── components/
│       │   │   ├── Navbar.tsx
│       │   │   ├── ProjectCard.tsx
│       │   │   ├── TaskCard.tsx
│       │   │   ├── ChatMessage.tsx
│       │   │   ├── DashboardStats.tsx
│       │   │   └── ProtectedRoute.tsx
│       │   ├── lib/
│       │   │   └── axios.ts              # Axios instance with interceptors
│       │   ├── services/
│       │   │   ├── authService.ts
│       │   │   ├── projectService.ts
│       │   │   ├── taskService.ts
│       │   │   └── messageService.ts
│       │   └── store/
│       │       ├── authStore.ts          # Auth state (Zustand + persist)
│       │       ├── projectStore.ts       # Project state
│       │       ├── taskStore.ts          # Task state
│       │       └── chatStore.ts          # Chat & socket state
│       ├── .env.example                  # Frontend env template
│       ├── .env.production               # Production API URL
│       ├── next.config.ts
│       ├── package.json
│       └── README.md
│
└── README.md                             # This file
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) >= 18.0.0
- [MongoDB](https://www.mongodb.com/) (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- Git

### Backend Setup

```bash
cd task/backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env and add your MONGO_URI and JWT_SECRET

# Start development server
npm run dev
```

The backend will run on `http://localhost:5000` by default.

### Frontend Setup

```bash
cd task/frontend

# Install dependencies
npm install

# Configure environment variables (optional for local backend)
cp .env.example .env.local

# Start development server
npm run dev
```

The frontend will run on `http://localhost:3000` by default.

---

## Environment Variables

### Backend (`task/backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret key for JWT signing |
| `CLIENT_URL` | Yes | Frontend URL for CORS (comma-separated for multiple) |
| `PORT` | No | Server port (default: 5000) |

### Frontend (`task/frontend/.env.local`)

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL (e.g., `http://localhost:5000/api`) |

---

## API Documentation

### Authentication
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Login and receive JWT | Public |
| GET | `/api/auth/me` | Get current user profile | Authenticated |
| GET | `/api/auth/users` | List all members | Admin only |

### Projects
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/projects` | List all accessible projects | Authenticated |
| GET | `/api/projects/:id` | Get project details | Admin / Member |
| POST | `/api/projects` | Create a new project | Admin only |
| PUT | `/api/projects/:id` | Update a project | Admin only |
| DELETE | `/api/projects/:id` | Delete a project | Admin only |

### Tasks
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/tasks` | List tasks (with filters) | Authenticated |
| POST | `/api/tasks` | Create a new task | Admin only |
| PUT | `/api/tasks/:id` | Update a task | Admin (full) / Member (status only) |
| DELETE | `/api/tasks/:id` | Delete a task | Admin only |

### Messages
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/messages/:projectId` | Get chat history | Admin / Member |

### WebSocket Events (Socket.IO)
| Event | Direction | Description |
|-------|-----------|-------------|
| `join-room` | Client -> Server | Join a project chat room |
| `leave-room` | Client -> Server | Leave a project chat room |
| `send-message` | Client -> Server | Send a chat message |
| `receive-message` | Server -> Client | Receive a new message |
| `typing` | Client -> Server | Emit typing indicator |
| `stop-typing` | Client -> Server | Stop typing indicator |

---

## RBAC & Permissions

| Action | Admin | Member |
|--------|-------|--------|
| Create/Delete Projects | Yes | No |
| Create/Delete Tasks | Yes | No |
| View Assigned Projects | Yes | Yes |
| View All Tasks | Yes | Yes (assigned projects only) |
| Update Task Status | Yes | Yes (own tasks only) |
| Access Project Chat | Yes | Yes (assigned projects only) |
| List All Users | Yes | No |

---

## Rate Limiting

| Endpoint | Limit | Window |
|----------|-------|--------|
| `POST /api/auth/login` | 40 requests | 15 minutes |
| `POST /api/auth/register` | 40 requests | 15 minutes |
| `POST /api/projects` | 1 request | 2 seconds (burst) |
| `POST /api/projects` | 30 requests | 1 minute (sustained) |
| `POST /api/tasks` | 1 request | 2 seconds (burst) |
| `POST /api/tasks` | 30 requests | 1 minute (sustained) |

Rate-limited responses return HTTP **429** with:
```json
{
  "success": false,
  "message": "Too many attempts. Please try again in a few minutes."
}
```

---

## Deployment

### Backend (Render)
1. Push code to GitHub.
2. On [Render](https://render.com): **New** -> **Web Service** -> Connect repo.
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`
6. Health check path: `/api/health`

### Frontend (Render / Vercel)
1. Connect repo on your hosting platform.
2. Set build command: `npm install && npm run build`
3. Set start command: `npm start`
4. Ensure `NEXT_PUBLIC_API_URL` points to your deployed backend.

> **Note:** After deploying the frontend, add its URL to the backend's `CLIENT_URL` environment variable (comma-separated with `localhost` if needed for local development).

---

## License

This project is built for educational and assignment purposes.

---

## Author

**Modadugu Venkata Akshaya**
