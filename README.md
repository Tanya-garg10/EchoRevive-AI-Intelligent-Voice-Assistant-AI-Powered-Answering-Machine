# 🎙️ EchoRevive AI - Intelligent Voice Assistant

**Reviving the Classic Answering Machine with AI-Powered Intelligence**

EchoRevive AI is a premium AI-powered voicemail intelligence platform that transforms passive voice messages into actionable intelligence through advanced AI analysis.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Python](https://img.shields.io/badge/python-3.11+-green)
![React](https://img.shields.io/badge/react-18+-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-teal)
![License](https://img.shields.io/badge/license-MIT-orange)

---

## ✨ Features

### 🎯 Core Features
- **Audio Recording/Upload**: Record voice messages directly or upload audio files
- **AI Transcription**: Accurate speech-to-text conversion
- **Intent Detection**: Automatically understand the purpose of each message
- **Priority Classification**: Smart prioritization (Critical, High, Normal, Low)
- **Task Extraction**: Automatically identify actionable tasks from messages
- **AI Response Generation**: Generate contextual, professional replies
- **Conversation Memory**: Track conversation history for better context
- **Advanced Search**: Search through messages by content, intent, or priority

### 🎨 UI/UX Features
- **Retro-Futuristic Design**: Nostalgic telephone aesthetic with modern AI interface
- **Real-time Waveform Visualization**: Visual feedback during recording
- **Dashboard Analytics**: Track message patterns and AI insights
- **Dark/Light Mode**: Adaptive theme support
- **Responsive Design**: Works seamlessly on desktop and mobile

### 🤖 AI Intelligence
- **Multi-Agent Architecture**: 6 specialized AI agents working together
  - Transcription Agent
  - Intent Detection Agent
  - Priority Agent
  - Action Extraction Agent
  - Response Agent
  - Quality Review Agent

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.11+**
- **Node.js 18+**
- **npm or yarn**
- **Git**

### Installation

#### 1. Clone the Repository
```bash
git clone https://github.com/Tanya-garg10/EchoRevive-AI-Intelligent-Voice-Assistant-AI-Powered-Answering-Machine.git
cd echorevive-ai
```

#### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

#### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Configure environment variables
cp .env.local.example .env.local
# Edit .env.local if needed
```

---

## 🎮 Running the Application

### Option 1: Using the Batch Script (Windows)

```bash
# Run from project root
start_echorevive.bat
```

This will automatically:
- Start the backend server on `http://localhost:8000`
- Start the frontend dev server on `http://localhost:5173`

### Option 2: Manual Start

#### Start Backend
```bash
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Start Frontend
```bash
cd frontend
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

---

## 📁 Project Structure

```
echorevive-ai/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── api/               # API endpoints
│   │   │   └── v1/
│   │   │       └── endpoints/ # Route handlers
│   │   ├── core/              # Core configuration
│   │   ├── db/                # Database models
│   │   │   └── models/        # SQLAlchemy models
│   │   ├── schemas/           # Pydantic schemas
│   │   ├── services/          # Business logic
│   │   ├── agents/            # AI agents (future)
│   │   └── utils/             # Utilities
│   ├── alembic/               # Database migrations
│   ├── uploads/               # Audio file storage
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Environment variables
│
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── auth/         # Authentication
│   │   │   ├── dashboard/    # Dashboard widgets
│   │   │   ├── inbox/        # Message inbox
│   │   │   ├── landing/      # Landing page
│   │   │   ├── layout/       # Layout components
│   │   │   └── recording/    # Audio recording
│   │   ├── contexts/          # React contexts
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   ├── styles/            # Global styles
│   │   └── types/             # TypeScript types
│   ├── package.json           # Node dependencies
│   └── vite.config.ts         # Vite configuration
│
├── .kiro/                      # Kiro IDE configuration
│   ├── specs/                 # Project specifications
│   └── steering/              # Design & architecture docs
│
├── start_echorevive.bat       # Windows startup script
└── README.md                  # This file
```

---

## 🔧 Configuration

### Backend Environment Variables (.env)

```env
# Database
DATABASE_URL=sqlite:///./echorevive.db

# Security
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Google Gemini AI
GEMINI_API_KEY=your-gemini-api-key-here

# File Upload
MAX_UPLOAD_SIZE=52428800  # 50MB
ALLOWED_EXTENSIONS=wav,mp3,m4a,ogg,flac
```

### Frontend Environment Variables (.env.local)

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME=EchoRevive AI
```

---

## 🎯 Usage Guide

### 1. Register/Login
- Create an account or log in with existing credentials
- Navigate to the dashboard

### 2. Record a Voice Message
- Go to "Recording Studio"
- Click the record button
- Speak your message
- Stop recording when done
- The AI will automatically process your message

### 3. View AI Analysis
- Go to "Voicemail Inbox"
- See transcription, intent, priority, and extracted tasks
- Generate AI responses with different tones
- Search and filter messages

### 4. Dashboard Insights
- View message statistics
- Track AI processing performance
- Monitor activity patterns
- Get AI-powered insights

---

## 🤖 AI Agent Architecture

### Agent Pipeline Flow

```
Audio Input
    ↓
[Transcription Agent] → Text + Confidence
    ↓
[Intent Detection Agent] → Intent + Categories
    ↓
[Priority Agent] → Priority Level + Reasons
    ↓
[Action Extraction Agent] → Tasks + Entities
    ↓
[Response Agent] → AI-Generated Reply
    ↓
[Quality Review Agent] → Validation + Score
    ↓
Final Analysis
```

### Agent Responsibilities

1. **Transcription Agent**: Converts audio to text using Google Gemini AI
2. **Intent Detection Agent**: Classifies message intent (appointment, callback, inquiry, etc.)
3. **Priority Agent**: Determines urgency level
4. **Action Extraction Agent**: Identifies actionable tasks and commitments
5. **Response Agent**: Generates contextual replies in various tones
6. **Quality Review Agent**: Validates all agent outputs for consistency

---

## 🎨 Design System

### Color Palette

- **Midnight Purple**: `#2E1B47` - Primary background
- **Halloween Orange**: `#FF6B35` - Primary CTAs
- **Soft Cream**: `#FFF9F0` - Light backgrounds
- **Electric Violet**: `#8A2BE2` - AI elements
- **Subtle Cyan**: `#00D4FF` - Interactive elements

### Typography

- **Primary Font**: Inter (Sans-serif)
- **Monospace Font**: JetBrains Mono

---

## 📚 API Documentation

### Authentication Endpoints

```
POST /api/v1/auth/register     - Register new user
POST /api/v1/auth/login        - Login user
POST /api/v1/auth/refresh      - Refresh access token
```

### Message Endpoints (Coming Soon)

```
POST /api/v1/messages/upload   - Upload audio message
GET  /api/v1/messages          - Get user messages
GET  /api/v1/messages/{id}     - Get specific message
DELETE /api/v1/messages/{id}   - Delete message
```

### Full API documentation available at: `http://localhost:8000/docs`

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm run test
```

---

## 🛠️ Development

### Code Style

#### Backend (Python)
- Follow PEP 8 guidelines
- Use Black for formatting
- Use type hints for all functions

#### Frontend (TypeScript)
- Use ESLint and Prettier
- Strict TypeScript mode
- Component-based architecture

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "feat: add your feature"

# Push to remote
git push origin feature/your-feature-name

# Create pull request on GitHub
```

---

## 🚧 Roadmap

### Phase 1: MVP ✅
- [x] User authentication
- [x] Audio recording/upload
- [x] Basic transcription
- [x] Dashboard UI
- [ ] AI agent integration

### Phase 2: Enhanced Features
- [ ] Real-time transcription
- [ ] Multi-language support
- [ ] Team collaboration
- [ ] Advanced analytics

### Phase 3: Enterprise Features
- [ ] Phone system integration
- [ ] Custom AI model training
- [ ] API for third-party integrations
- [ ] Mobile app

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

- **Developer**: [Tanya Garg](https://github.com/Tanya-garg10)

---

## 🙏 Acknowledgments

- Google Gemini AI for transcription and analysis
- FastAPI for the excellent backend framework
- React and Vite for the modern frontend stack
- Tailwind CSS for the beautiful UI
- The open-source community

---

## 📞 Support

For support, email support@echorevive.ai or open an issue on GitHub.

---

## 🔗 Links

- **GitHub Repository**: https://github.com/Tanya-garg10/EchoRevive-AI-Intelligent-Voice-Assistant-AI-Powered-Answering-Machine
- **Documentation**: Coming soon
- **Website**: Coming soon

---

**Made with ❤️ by the EchoRevive AI Team**
