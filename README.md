# Real-time Collaborative Task Management System

A full-stack task management application with real-time collaboration features.

## Tech Stack

- **Frontend**: Next.js 14+ with TypeScript and App Router
- **Backend**: Nest.js with TypeScript
- **Database**: PostgreSQL with TypeORM
- **Real-time**: Socket.io (WebSockets)
- **Authentication**: JWT tokens

## Project Structure

```
wappnet-test-app/
├── frontend/          # Next.js application
├── backend/           # Nest.js application
├── package.json       # Root package.json for workspace management
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Docker (optional, for PostgreSQL)

### Installation

1. Install all dependencies:
```bash
npm run install:all
```

2. Set up environment variables:

**Backend** (`backend/.env`):
```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=task_management
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h
PORT=3000
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

3. Start PostgreSQL database (if not running):
```bash
# Using Docker
docker run --name postgres-task -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=task_management -p 5432:5432 -d postgres
```

4. Run database migrations (from backend directory):
```bash
cd backend
npm run migration:run
```

5. Start development servers:
```bash
npm run dev
```

This will start both the backend (http://localhost:3000) and frontend (http://localhost:3000) concurrently.

## Development

- Backend API: http://localhost:3000
- Frontend: http://localhost:3000
- API Documentation: http://localhost:3000/api (if Swagger is configured)

## Features

- User authentication (register/login)
- Create, read, update, and delete tasks
- Real-time task updates via WebSockets
- Task ownership and validation
- JWT-based authentication

