# AI-Powered Todo Application - Complete Hackathon Project

A modern, full-stack todo application with AI integration and Docker deployment built across four phases for the "Evolution of Todo" Hackathon.

**Built with:** Claude Code + Speckit | **Technology Stack:** Next.js, FastAPI, Google Gemini AI, Docker

---

## 🎯 Project Overview

This is a production-ready, enterprise-grade todo application featuring:
- **Frontend**: Next.js 16 with TypeScript and Tailwind CSS v4
- **Backend**: Python FastAPI with SQLModel ORM
- **Database**: SQLite (development) / PostgreSQL (production-ready)
- **AI Integration**: Google Gemini AI with MCP (Model Context Protocol) tools
- **Authentication**: JWT-based secure authentication
- **UI/UX**: Fortune 500-level design with comprehensive dashboard
- **Deployment**: Fully containerized with Docker and Docker Compose

---

## ✨ Features by Phase

### Phase I: Foundation (Console Application)
- ✅ Basic CRUD operations in Python
- ✅ In-memory task storage
- ✅ Command-line interface
- ✅ Task management logic

### Phase II: Full-Stack Web Application
- ✅ **Frontend**: Next.js 16 with TypeScript
- ✅ **Backend**: FastAPI with SQLModel
- ✅ **Database**: SQLite with persistent storage
- ✅ **Authentication**: JWT-based sign up/sign in
- ✅ **Multi-user Support**: Isolated task lists per user
- ✅ **RESTful API**: Complete CRUD endpoints
- ✅ **Responsive Design**: Modern UI with Tailwind CSS

### Phase III: AI Integration
- ✅ **AI Chat Interface**: Natural language task management
- ✅ **Gemini AI Integration**: Powered by Google's Gemini 2.0 Flash
- ✅ **MCP Tools**: Custom AI tools for task operations
  - `add_task` - Create tasks via natural language
  - `list_tasks` - View tasks with AI summaries
  - `complete_task` - Mark tasks as done
  - `delete_task` - Remove tasks
  - `update_task` - Modify task details
- ✅ **Conversational UI**: Chat with AI to manage tasks
- ✅ **Context-Aware**: AI understands task context and user intent
- ✅ **Conversation History**: Persistent chat sessions

### Phase IV: Docker Deployment
- ✅ **Containerization**: Docker images for frontend and backend
- ✅ **Docker Compose**: Multi-container orchestration
- ✅ **Production Ready**: Optimized images with security best practices
- ✅ **Documentation**: Kubernetes manifests and Helm charts documented
- ✅ **Deployment Verified**: Both services running and accessible

### UI/UX Enhancements (Ongoing)
- ✅ **Fortune 500 Design**: Professional enterprise-grade interface
- ✅ **Comprehensive Dashboard**: Stats cards with productivity insights
- ✅ **Time-Based Greetings**: Good Morning/Afternoon/Evening
- ✅ **Progress Visualization**: Animated progress bars and trend indicators
- ✅ **Motivational Content**: Daily quotes from business leaders
- ✅ **Performance Analytics**: Detailed productivity insights
- ✅ **Smooth Animations**: Fade-in, scale, and gradient animations
- ✅ **Sidebar Navigation**: Collapsible sidebar with user profile

---

## 🏗️ Architecture

```
d:\Hackathon-Project II/
├── frontend/                   # Next.js application
│   ├── app/
│   │   ├── page.tsx           # Landing page (auth)
│   │   ├── dashboard/         # Enterprise dashboard
│   │   ├── chat/              # AI chat interface
│   │   ├── layout.tsx         # Root layout
│   │   └── globals.css        # Modern design system
│   ├── lib/
│   │   ├── api.ts             # API client
│   │   └── auth.ts            # Auth utilities
│   ├── Dockerfile             # Frontend container
│   └── .dockerignore          # Docker exclusions
│
├── backend/                    # FastAPI application
│   ├── main.py                # App entry point
│   ├── models.py              # SQLModel schemas
│   ├── database.py            # DB configuration
│   ├── auth.py                # JWT middleware
│   ├── mcp_tools.py           # AI tool definitions
│   ├── routes/
│   │   ├── auth.py            # Auth endpoints
│   │   ├── tasks.py           # Task endpoints
│   │   └── chat.py            # Chat endpoints
│   ├── Dockerfile             # Backend container
│   ├── .dockerignore          # Docker exclusions
│   └── requirements.txt       # Python dependencies
│
├── docker-compose.yml          # Multi-container orchestration
├── .env.example               # Environment variables template
├── phase-1/                   # Phase I documentation
├── src/                       # Reference code
├── specs/                     # Technical specifications
├── constitution.md            # Project overview
├── CLAUDE.md                  # Development guide
├── PHASE4-DEPLOYMENT.md       # Docker deployment guide
└── README.md                  # This file
```

---

## 🚀 Getting Started

### Option 1: Docker Deployment (Recommended)

**Prerequisites:**
- Docker Desktop installed and running
- Ports 3000 and 8000 available

**Quick Start:**
```powershell
# Clone/navigate to project
cd d:\Hackathon

# Create .env file (optional)
Copy-Item .env.example .env
# Edit .env and add your GEMINI_API_KEY

# Start the application
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000/docs

# Stop the application
docker-compose down
```

**Verify Deployment:**
```powershell
# Check containers are running
docker ps

# View logs
docker-compose logs -f

# View backend logs only
docker logs todo-backend

# View frontend logs only
docker logs todo-frontend
```

### Option 2: Local Development

#### Prerequisites
- Python 3.11+
- Node.js 20+ (required for Next.js 16)
- Google Gemini API key (for AI features)

#### Backend Setup

```powershell
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Create .env file
echo GEMINI_API_KEY=your_api_key_here > .env
echo JWT_SECRET_KEY=your_secret_key_here >> .env

# Run the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: http://localhost:8000

#### Frontend Setup

```powershell
cd frontend

# Install dependencies
npm install

# Create .env.local file
echo NEXT_PUBLIC_API_URL=http://localhost:8000 > .env.local

# Run the development server
npm run dev
```

Frontend will be available at: http://localhost:3000

---

## 📦 Docker Images

### Backend Image: `todo-backend:latest`
- **Size:** 586MB
- **Base:** Python 3.11 slim
- **Components:**
  - FastAPI + Uvicorn
  - SQLModel ORM
  - Google Generative AI (Gemini)
  - JWT authentication
  - PostgreSQL support

### Frontend Image: `todo-frontend:latest`
- **Size:** ~1.3GB
- **Base:** Node.js 20 Alpine
- **Components:**
  - Next.js 16.1.1
  - React with TypeScript
  - Tailwind CSS v4
  - Development mode enabled

**Build Images Manually:**
```powershell
# Build backend
cd backend
docker build -t todo-backend:latest .

# Build frontend
cd frontend
docker build -t todo-frontend:latest .
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/signup` - Create new user account
- `POST /api/signin` - Sign in and get JWT token

### Tasks
- `GET /api/{user_id}/tasks` - List all tasks
- `POST /api/{user_id}/tasks` - Create new task
- `GET /api/{user_id}/tasks/{task_id}` - Get specific task
- `PUT /api/{user_id}/tasks/{task_id}` - Update task
- `DELETE /api/{user_id}/tasks/{task_id}` - Delete task
- `PATCH /api/{user_id}/tasks/{task_id}/complete` - Toggle task completion

### AI Chat
- `POST /api/chat` - Send message to AI assistant

**API Documentation:** http://localhost:8000/docs (Swagger UI)

---

## 🤖 AI Features

### MCP Tools
The AI assistant has access to the following tools:

1. **add_task** - Create new tasks
   ```
   User: "Add a task to buy groceries"
   AI: Creates task and confirms
   ```

2. **list_tasks** - View all tasks
   ```
   User: "Show me my tasks"
   AI: Lists all tasks with details
   ```

3. **complete_task** - Mark tasks as done
   ```
   User: "Mark the groceries task as complete"
   AI: Completes task and confirms
   ```

4. **delete_task** - Remove tasks
   ```
   User: "Delete the old task"
   AI: Removes task and confirms
   ```

5. **update_task** - Modify task details
   ```
   User: "Change the task title to 'Buy organic groceries'"
   AI: Updates task and confirms
   ```

### Natural Language Examples
- "What tasks do I have today?"
- "Add a task to finish the report by Friday"
- "Mark all my shopping tasks as complete"
- "Delete all completed tasks"
- "Update my meeting task to 3 PM"

---

## 🎨 UI/UX Features

### Dashboard
- **Stats Cards**: Total, Active, Done, Completion Rate
- **Progress Bars**: Visual task completion tracking
- **Trend Indicators**: Performance insights (Excellent, On Track, Building)
- **Time-Based Greetings**: Personalized welcome messages
- **Motivational Quotes**: Daily inspiration from business leaders
- **Performance Analytics**: Detailed productivity recommendations

### Design System
- **Color Palette**: Dark theme with vibrant accents (blue, emerald, purple, amber)
- **Typography**: Inter font family
- **Animations**: Smooth fade-in, scale, and gradient effects
- **Glass Morphism**: Modern translucent card designs
- **Responsive**: Works on desktop, tablet, and mobile

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 16.1.1
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Libraries**: React Hot Toast, Canvas Confetti
- **Build Tool**: Turbopack

### Backend
- **Framework**: FastAPI 0.115.5
- **Language**: Python 3.11+
- **ORM**: SQLModel 0.0.22
- **Server**: Uvicorn 0.32.1
- **Authentication**: python-jose (JWT)
- **AI**: google-generativeai 0.8.3

### Database
- **Development**: SQLite
- **Production**: PostgreSQL (via psycopg2-binary)

### DevOps
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **Documentation**: Kubernetes manifests, Helm charts

---

## 📊 Project Phases

### ✅ Phase I: Foundation (Completed)
- Console-based Python application
- In-memory task storage
- Basic CRUD operations

### ✅ Phase II: Full-Stack Web Application (Completed)
- Next.js frontend with TypeScript
- FastAPI backend with SQLModel
- JWT authentication
- Persistent database storage
- RESTful API

### ✅ Phase III: AI Integration (Completed)
- Google Gemini AI integration
- MCP tools for task management
- Chat interface
- Natural language processing
- Conversation history

### ✅ Phase IV: Docker Deployment (Completed)
- Dockerfiles for frontend and backend
- Docker Compose configuration
- Multi-container orchestration
- Production-ready images
- Deployment documentation

### 🔜 Phase V: Advanced Cloud Deployment (Future)
- Kafka event streaming
- Dapr microservices
- DigitalOcean DOKS deployment
- CI/CD pipeline
- Production environment

---

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
```env
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET_KEY=your_jwt_secret_key_here
DATABASE_URL=sqlite:///./todo.db
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Docker Compose (.env):**
```env
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET_KEY=your_jwt_secret_key_here
DATABASE_URL=sqlite:///./todo.db
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 🐛 Troubleshooting

### Docker Issues

**Containers won't start:**
```powershell
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Rebuild images
docker-compose up --build
```

**Port already in use:**
```powershell
# Stop existing containers
docker-compose down

# Or change ports in docker-compose.yml
```

**Backend can't connect to database:**
```powershell
# Check environment variables
docker-compose config

# Verify .env file exists
```

### Local Development Issues

**Backend: Module not found:**
```powershell
# Ensure virtual environment is activated
.\venv\Scripts\activate

# Reinstall dependencies
pip install -r requirements.txt
```

**Frontend: Node version error:**
```powershell
# Check Node.js version (must be >= 20.9.0)
node --version

# Update Node.js if needed
```

**API connection error:**
- Verify backend is running on port 8000
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Ensure no firewall blocking localhost

---

## 📸 Screenshots

### Landing Page
Modern AI-themed authentication interface with glassmorphism effects and secure sign-in.

![Landing Page](screenshots/landing-page.png)

### Enterprise Dashboard
Productivity Command Center with stats cards, progress tracking, and executive insights.

![Dashboard](screenshots/dashboard.png)

### Task Management
Clean task interface with completion tracking, confetti celebrations, and intuitive controls.

![Tasks View](screenshots/tasks-view.png)

---

## 📝 Development Notes

### Built With
- **Claude Code**: AI-powered development assistant
- **Speckit**: Specification-driven development framework
- **Spec-Driven Approach**: All features implemented from detailed specifications

### Key Achievements
- ✅ Fully functional full-stack application
- ✅ AI integration with natural language processing
- ✅ Enterprise-grade UI/UX design
- ✅ Production-ready Docker deployment
- ✅ Comprehensive documentation
- ✅ RESTful API with Swagger documentation
- ✅ Secure JWT authentication
- ✅ Multi-user support with data isolation

---

## 🎯 Hackathon Compliance

This project was built following the hackathon requirements:
- ✅ **Spec-Driven Development**: All features implemented from specifications
- ✅ **Claude Code + Speckit**: Used exclusively for development
- ✅ **Phase-Based Approach**: Completed Phases I-IV
- ✅ **AI Integration**: Gemini AI with MCP tools
- ✅ **Cloud-Native**: Docker containerization
- ✅ **Documentation**: Comprehensive guides and specifications
- ✅ **No Manual Coding**: All code generated via Claude Code

---

## 📚 Additional Documentation

- `constitution.md` - Project overview and requirements
- `CLAUDE.md` - Development guide and best practices
- `PHASE4-DEPLOYMENT.md` - Docker deployment guide
- `specs/api-spec.md` - API specification
- `phase-1/README.md` - Phase I documentation

---

## 🚀 Deployment

### Local Docker Deployment
```powershell
docker-compose up -d
```

### Kubernetes Deployment (Documented)
See `PHASE4-DEPLOYMENT.md` for Kubernetes manifests and Helm charts.

### Cloud Deployment (Future - Phase V)
- DigitalOcean Kubernetes (DOKS)
- Kafka event streaming
- Dapr microservices
- CI/CD pipeline

---

## 🎉 Success Metrics

- ✅ **100% Feature Completion**: All planned features implemented
- ✅ **Zero Manual Code**: Fully spec-driven development
- ✅ **Production Ready**: Containerized and deployable
- ✅ **AI-Powered**: Natural language task management
- ✅ **Enterprise Grade**: Professional UI/UX design
- ✅ **Well Documented**: Comprehensive guides and specs

---

## 📄 License

This project was created for the "Evolution of Todo" Hackathon.

---

## 🙏 Acknowledgments

- **Claude Code** - AI development assistant
- **Speckit** - Specification framework
- **Google Gemini AI** - AI integration
- **Hackathon Organizers** - For the challenge and opportunity

---

**Project Status:** ✅ **Phase IV Complete - Production Ready**

**Last Updated:** January 11, 2026

**Developed by:** Claude Code + Speckit
