# CollabFlow - Collaborative Project Management System

A full-stack MERN application that helps teams organize projects, manage tasks, collaborate with members, and track project progress through a Kanban board.

## Features

- JWT-based authentication
- Role-based access control
- Project creation and management
- Project member management
- Task creation and assignment
- Kanban board with task statuses
- Task priority and filtering
- Task comments
- Real-time notifications using Socket.IO
- Dashboard with task statistics

## Tech Stack

**Frontend:** React, Vite, Axios, React Router

**Backend:** Node.js, Express.js

**Database:** MongoDB, Mongoose

**Authentication:** JWT, bcrypt

**Real-time Communication:** Socket.IO

**Deployment:** Vercel, Render, MongoDB Atlas

## Architecture

React communicates with the Express backend through REST APIs. Socket.IO handles real-time notifications, while MongoDB stores users, projects, tasks, comments, and notifications.

## Project Structure

```text
collabflow/
├── frontend/
├── backend/
└── README.md
```

## Installation

### Backend

```bash
cd backend
npm install
npm run dev
```

Configure your backend environment variables before starting.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Configure the frontend API and Socket.IO URLs.

## Environment Variables

Backend:

- PORT
- MONGO_URI
- JWT_SECRET
- CLIENT_URL

Frontend:

- VITE_API_URL
- VITE_SOCKET_URL

## Future Improvements

- Drag-and-drop task management
- Email notifications
- File attachments
- Advanced project analytics
- Automated testing and CI/CD

## Author

Teena Verma

GitHub: Add your GitHub profile URL

Live Demo: Add your deployed application URL
