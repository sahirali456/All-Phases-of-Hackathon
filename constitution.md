# Hackathon Constitution

## Project Overview

**Project Name:** AI-Powered Todo Application  
**Team:** Solo Developer  
**Technology Stack:** Next.js, FastAPI, Google Gemini AI, SQLite

## Project Description

An intelligent task management application that combines traditional todo functionality with AI-powered assistance. Users can manage tasks through both a standard dashboard interface and an AI chat interface powered by Google's Gemini AI.

## Core Features

### 1. User Authentication
- Secure sign-up and sign-in functionality
- JWT-based authentication
- Password hashing with bcrypt
- Session management

### 2. Task Management
- Create, read, update, and delete tasks
- Mark tasks as complete/incomplete
- Task descriptions and metadata
- Real-time task updates

### 3. AI Chat Interface
- Natural language task creation
- Conversational AI assistant
- Context-aware responses
- Task management through chat

### 4. Modern UI/UX
- Responsive design
- Dark theme with gradient accents
- Glass morphism effects
- Smooth animations and transitions
- Comprehensive dashboard with stats

## Technical Architecture

### Frontend (Next.js 16.1.1)
- **Framework:** Next.js with TypeScript
- **Styling:** Tailwind CSS v4
- **State Management:** React Hooks
- **API Communication:** Fetch API
- **Notifications:** react-hot-toast
- **Animations:** CSS animations, canvas-confetti

### Backend (FastAPI)
- **Framework:** FastAPI (Python)
- **Database:** SQLite with SQLModel
- **Authentication:** JWT tokens
- **AI Integration:** Google Gemini AI
- **MCP Tools:** Custom tool definitions for AI

### Database Schema
```sql
Users Table:
- id (UUID, Primary Key)
- email (String, Unique)
- password_hash (String)
- name (String)
- created_at (DateTime)

Tasks Table:
- id (Integer, Primary Key)
- user_id (UUID, Foreign Key)
- title (String)
- description (String, Optional)
- completed (Boolean)
- created_at (DateTime)
- updated_at (DateTime)

Conversations Table:
- id (Integer, Primary Key)
- user_id (UUID, Foreign Key)
- messages (JSON)
- created_at (DateTime)
- updated_at (DateTime)
```

## Development Phases

### Phase 1: Foundation
- ✅ Project setup and structure
- ✅ Database schema design
- ✅ Basic authentication system
- ✅ CRUD operations for tasks

### Phase 2: Core Features
- ✅ Frontend UI implementation
- ✅ Task management interface
- ✅ User authentication flow
- ✅ API integration

### Phase 3: AI Integration
- ✅ Gemini AI integration
- ✅ MCP tools implementation
- ✅ Chat interface
- ✅ Natural language processing

### Phase 4: UI/UX Enhancement
- ✅ Modern design system
- ✅ Comprehensive dashboard
- ✅ Stats and insights
- ✅ Animations and polish

## API Endpoints

### Authentication
- `POST /auth/signup` - Create new user account
- `POST /auth/signin` - Authenticate user
- `GET /auth/me` - Get current user info

### Tasks
- `GET /tasks/{user_id}` - Get all tasks for user
- `POST /tasks/{user_id}` - Create new task
- `PUT /tasks/{user_id}/{task_id}` - Update task
- `DELETE /tasks/{user_id}/{task_id}` - Delete task
- `POST /tasks/{user_id}/{task_id}/toggle` - Toggle completion

### Chat
- `POST /chat/{user_id}/chat` - Send message to AI
- `GET /chat/{user_id}/conversations` - Get conversation history
- `DELETE /chat/{user_id}/conversations/{conversation_id}` - Delete conversation

## Environment Variables

### Backend (.env)
```
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET_KEY=your_secret_key_here
DATABASE_URL=sqlite:///./todo.db
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Deployment Considerations

### Frontend
- Platform: Vercel (recommended)
- Build Command: `npm run build`
- Output Directory: `.next`

### Backend
- Platform: Railway, Render, or similar
- Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Python Version: 3.11+

## Success Criteria

- ✅ Functional authentication system
- ✅ Complete CRUD operations for tasks
- ✅ AI-powered chat interface
- ✅ Modern, responsive UI
- ✅ Comprehensive dashboard with insights
- ✅ Smooth user experience
- ✅ Error handling and validation
- ✅ Security best practices

## Future Enhancements

- Task categories and tags
- Due dates and reminders
- Task priorities
- Collaboration features
- Mobile app
- Advanced AI features
- Analytics and reporting

## License

MIT License - Open source project for hackathon submission.

## Acknowledgments

- Google Gemini AI for natural language processing
- Next.js team for the excellent framework
- FastAPI for the high-performance backend
- Tailwind CSS for styling utilities
