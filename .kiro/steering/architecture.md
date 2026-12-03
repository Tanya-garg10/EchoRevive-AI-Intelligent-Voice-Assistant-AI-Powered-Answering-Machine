---
inclusion: always
name: EchoRevive Architecture
description: System architecture and technical guidelines
---

# EchoRevive AI - Architecture Steering

## System Overview

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                  │
│  • Landing Page     • Dashboard      • Studio       │
│  • Authentication   • Inbox          • Settings     │
└───────────┬─────────────────────────────────────────┘
            │ HTTPS / WebSocket
┌───────────▼─────────────────────────────────────────┐
│                Backend API (FastAPI)                │
│  • Auth Service     • Message Service • AI Service  │
│  • File Handling    • Task Service    • Search      │
└───────────┬─────────────────────────────────────────┘
            │ Internal Calls
┌───────────▼─────────────────────────────────────────┐
│                AI Processing Pipeline                │
│  Transcription → Intent → Priority → Action → Reply │
└───────────┬─────────────────────────────────────────┘
            │ Database / Cache
┌───────────▼─────────────────────────────────────────┐
│               Data Layer (SQLite/PostgreSQL)        │
│  • Users          • Messages      • Tasks          │
│  • Transcriptions • Analysis      • Conversations  │
└─────────────────────────────────────────────────────┘
```

## Technology Stack Standards

### Frontend (TypeScript/React)
- **Framework:** React 18+ with TypeScript strict mode
- **Build Tool:** Vite for development and production builds
- **Styling:** Tailwind CSS with custom design tokens
- **State Management:** React Context + useState/useReducer
- **Routing:** React Router v6
- **HTTP Client:** Axios with interceptors
- **Animation:** Framer Motion for complex animations
- **Charts:** Recharts for data visualization
- **Icons:** Lucide React

### Backend (Python/FastAPI)
- **Framework:** FastAPI with Pydantic v2
- **Database ORM:** SQLAlchemy 2.0+
- **Migrations:** Alembic
- **Authentication:** JWT tokens
- **File Handling:** Python's built-in tempfile + validation
- **AI Integration:** Google Generative AI SDK for Gemini
- **Caching:** Simple in-memory cache for development

### Development Tools
- **Package Manager:** npm (frontend), pip (backend)
- **Linting:** ESLint (frontend), flake8 (backend)
- **Formatting:** Prettier (frontend), Black (backend)
- **Testing:** Vitest + React Testing Library (frontend), pytest (backend)
- **Type Checking:** TypeScript strict, mypy (backend)

## Database Design Principles

### Schema Guidelines
- Use explicit foreign key relationships
- Add indexes for frequent query patterns
- Use timestamps (created_at, updated_at) on all models
- Soft delete where appropriate (is_deleted flag)
- Normalize where it improves data integrity

### Model Organization
```
models/
├── user.py          # User accounts and profiles
├── message.py       # Voice messages and metadata
├── transcription.py # Transcription results
├── analysis.py      # AI analysis results
├── task.py         # Extracted tasks
├── reply.py        # Generated replies
└── conversation.py # Conversation history
```

## API Design Standards

### REST Conventions
- Use nouns for resources (not verbs)
- Version APIs: `/api/v1/...`
- Use HTTP methods appropriately:
  - GET: Retrieve resources
  - POST: Create resources
  - PUT: Replace resources
  - PATCH: Update resources
  - DELETE: Remove resources

### Response Format
```json
{
  "data": { ... },           // Main response data
  "meta": {                  // Metadata
    "timestamp": "2026-12-02T20:15:00Z",
    "request_id": "req_123"
  },
  "errors": []               // Array of error objects if any
}
```

### Error Handling
- Return appropriate HTTP status codes
- Provide clear error messages
- Include error codes for client handling
- Log errors with context for debugging

## AI Pipeline Architecture

### Agent Responsibilities

**Agent 1: Transcription Agent**
- Input: Audio file
- Output: {text: string, confidence: float, language: string}
- Fallback: Mock transcription for demo mode

**Agent 2: Intent Detection Agent**
- Input: Transcription text
- Output: {intent: string, confidence: float, categories: string[]}
- Intents: appointment, callback, inquiry, complaint, info, personal

**Agent 3: Priority Agent**
- Input: Transcription + Intent
- Output: {priority: string, confidence: float, reasons: string[]}
- Priorities: critical, high, normal, low

**Agent 4: Action Extraction Agent**
- Input: Transcription + Intent + Priority
- Output: {tasks: Task[], entities: Entity[], dates: Date[], commitments: string[]}

**Agent 5: Response Agent**
- Input: All previous agent outputs + conversation context
- Output: {reply: string, tone: string, confidence: float}

**Agent 6: Quality Review Agent**
- Input: All agent outputs
- Output: {valid: boolean, issues: string[], score: float}

### Pipeline Execution
1. Sequential execution with error boundaries
2. Each agent can skip if prerequisites fail
3. Results aggregated into unified analysis
4. Execution logged for debugging

## Security Guidelines

### Authentication & Authorization
- Use JWT tokens with reasonable expiration
- Implement refresh token mechanism
- Role-based access control (RBAC)
- Secure password hashing (bcrypt)

### Data Protection
- Encrypt sensitive data at rest
- Secure file upload validation
- Rate limiting on APIs
- Input validation on all endpoints

### API Security
- CORS configuration for frontend only
- HTTPS enforcement
- API key validation for external services
- Request logging without sensitive data

## Performance Guidelines

### Frontend Performance
- Code splitting with React.lazy()
- Image optimization
- Bundle size monitoring
- Memoization of expensive computations

### Backend Performance
- Database query optimization
- Connection pooling
- Response caching
- Async processing for long operations

### Audio Processing
- Limit audio file size (max 50MB)
- Process in background where possible
- Provide progress updates
- Timeout handling for long transcriptions

## Deployment Architecture

### Development Environment
- SQLite database
- Local file storage
- Mock AI responses available
- Hot reload for frontend

### Production Environment
- PostgreSQL database
- Cloud storage for audio files
- Real AI integration
- Load balancing for API
- CDN for static assets

### Containerization
- Separate containers for frontend and backend
- Environment variable configuration
- Health check endpoints
- Log aggregation

## Monitoring & Observability

### Logging
- Structured logging (JSON format)
- Different log levels (DEBUG, INFO, WARN, ERROR)
- Request/response logging
- Error stack traces

### Metrics
- API response times
- Error rates
- User activity metrics
- AI processing times

### Health Checks
- Database connectivity
- External service availability
- Disk space monitoring
- API endpoint health

---
*Version: 1.0*
*Last Updated: December 2, 2026*