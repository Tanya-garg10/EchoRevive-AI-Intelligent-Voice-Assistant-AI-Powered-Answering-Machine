---
inclusion: always
name: EchoRevive Coding Standards
description: Code quality and development standards
---

# EchoRevive AI - Coding Standards

## General Principles

### 1. Code Quality Over Speed
Write maintainable, readable code first. Optimize for clarity.

### 2. Consistency
Follow established patterns. When in doubt, match existing code.

### 3. Documentation
Document why, not what. Comments should explain complex logic, not repeat code.

### 4. Testing
Write tests for behavior, not implementation. Test edge cases.

## Frontend Standards (TypeScript/React)

### TypeScript
- Use strict TypeScript configuration
- Avoid `any` type - use `unknown` if type is truly unknown
- Define interfaces for component props
- Use type guards for runtime type checking

```typescript
// Good
interface User {
  id: string;
  name: string;
  email: string;
}

// Bad
const user: any = {};
```

### React Components
- Use functional components with hooks
- Keep components small and focused (Single Responsibility)
- Use custom hooks for reusable logic
- Memoize expensive computations with `useMemo`
- Avoid unnecessary re-renders with `React.memo`

```typescript
// Good - Focused component
const UserAvatar: React.FC<UserAvatarProps> = ({ user, size }) => {
  return <img src={user.avatar} alt={user.name} className={`avatar-${size}`} />;
};

// Good - Custom hook
const useAudioRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  
  // ... implementation
  
  return { isRecording, audioBlob, startRecording, stopRecording };
};
```

### Styling with Tailwind
- Use Tailwind classes directly in JSX
- Extract repetitive patterns to components
- Use `@apply` sparingly in CSS files
- Follow responsive design patterns

```typescript
// Good
<div className="flex flex-col md:flex-row gap-4 p-6 bg-gradient-to-br from-purple-900 to-violet-800 rounded-2xl shadow-lg">
  {/* content */}
</div>

// Bad - Inline styles
<div style={{ display: 'flex', flexDirection: 'column', padding: '24px' }}>
  {/* content */}
</div>
```

### State Management
- Use local state for component-specific data
- Use context for app-wide state (theme, auth)
- Consider Zustand or similar for complex state
- Avoid prop drilling - use context when needed

### Error Handling
- Use error boundaries for React component errors
- Display user-friendly error messages
- Log errors to monitoring service
- Provide recovery options

## Backend Standards (Python/FastAPI)

### Python Style
- Follow PEP 8 guidelines
- Use Black for formatting
- Maximum line length: 88 characters
- Use type hints for all function signatures

```python
# Good
def process_audio(
    audio_file: UploadFile,
    user_id: UUID
) -> tuple[Transcription, Analysis]:
    """Process audio file and return transcription with analysis."""
    # Implementation
    pass

# Bad
def process_audio(audio_file, user_id):
    # No type hints, unclear return type
    pass
```

### FastAPI Best Practices
- Use dependency injection for reusable logic
- Validate input with Pydantic models
- Document APIs with OpenAPI
- Use background tasks for long operations

```python
# Good - Pydantic model for validation
class MessageCreate(BaseModel):
    audio_file: UploadFile
    sender_name: Optional[str] = None
    priority_hint: Optional[str] = None
    
    @validator('priority_hint')
    def validate_priority(cls, v):
        if v and v not in ['low', 'normal', 'high', 'critical']:
            raise ValueError('Invalid priority value')
        return v

# Good - Dependency injection
async def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    user = await authenticate_user(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return user
```

### Database Access
- Use SQLAlchemy sessions properly
- Close sessions in finally blocks
- Use transactions for multiple operations
- Avoid N+1 query problems

```python
# Good
async def get_user_messages(user_id: UUID, db: Session) -> list[Message]:
    try:
        messages = db.query(Message).filter(
            Message.user_id == user_id,
            Message.is_deleted == False
        ).order_by(Message.created_at.desc()).all()
        return messages
    finally:
        db.close()

# Bad - Session not closed
messages = db.query(Message).all()
# Session remains open
```

### Error Handling
- Use custom exception classes
- Log exceptions with context
- Return appropriate HTTP status codes
- Provide helpful error messages

```python
# Good
class AudioProcessingError(Exception):
    """Raised when audio processing fails."""
    pass

@app.post("/upload")
async def upload_audio(file: UploadFile = File(...)):
    try:
        result = await process_audio_file(file)
        return result
    except AudioProcessingError as e:
        logger.error(f"Audio processing failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=422,
            detail="Failed to process audio file"
        )
    except Exception as e:
        logger.error(f"Unexpected error: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail="Internal server error"
        )
```

## Testing Standards

### Frontend Tests
- Use React Testing Library
- Test user interactions, not implementation details
- Mock external APIs and services
- Test error states and loading states

```typescript
// Good - Testing user interaction
test('should start recording when record button is clicked', async () => {
  const { getByRole } = render(<RecordingStudio />);
  const recordButton = getByRole('button', { name: /record/i });
  
  fireEvent.click(recordButton);
  
  expect(getByText(/recording/i)).toBeInTheDocument();
});

// Bad - Testing implementation details
test('should set isRecording to true', () => {
  // This tests implementation, not behavior
});
```

### Backend Tests
- Use pytest fixtures for test setup
- Test both success and failure cases
- Use dependency injection for easy mocking
- Test database operations with test database

```python
# Good
@pytest.mark.asyncio
async def test_upload_audio_success():
    """Test successful audio upload."""
    test_file = create_test_audio_file()
    
    response = await client.post(
        "/api/upload",
        files={"file": test_file}
    )
    
    assert response.status_code == 200
    assert "transcription" in response.json()

# Good - Testing failure case
@pytest.mark.asyncio
async def test_upload_audio_invalid_format():
    """Test upload with invalid audio format."""
    invalid_file = create_invalid_file()
    
    response = await client.post(
        "/api/upload",
        files={"file": invalid_file}
    )
    
    assert response.status_code == 422
    assert "invalid format" in response.json()["detail"].lower()
```

### Integration Tests
- Test complete user workflows
- Test API endpoints with real database
- Test error scenarios
- Test performance under load

## Code Organization

### Frontend Structure
```
src/
├── components/          # Reusable UI components
│   ├── common/         # Button, Input, Card, etc.
│   ├── layout/         # Header, Sidebar, Footer
│   └── features/       # Feature-specific components
├── hooks/              # Custom React hooks
├── pages/              # Page components
├── services/           # API service calls
├── store/              # State management
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── styles/             # Global styles, Tailwind config
```

### Backend Structure
```
app/
├── api/                # API endpoints
│   ├── v1/            # API version 1
│   └── dependencies/  # FastAPI dependencies
├── core/              # Core application logic
│   ├── config/        # Configuration
│   ├── security/      # Authentication, authorization
│   └── exceptions/    # Custom exceptions
├── db/                # Database models and migrations
├── models/            # Pydantic models
├── schemas/           # Database schemas
├── services/          # Business logic services
├── agents/            # AI agents
└── utils/             # Utility functions
```

## Git & Version Control

### Commit Messages
Use conventional commit format:
```
feat: add audio recording capability
fix: resolve audio playback issue on mobile
docs: update README with installation instructions
style: format code with prettier
refactor: reorganize component structure
test: add tests for transcription service
chore: update dependencies
```

### Branch Strategy
- `main`: Production-ready code
- `develop`: Integration branch
- `feature/*`: New features
- `fix/*`: Bug fixes
- `release/*`: Release preparation

### Pull Requests
- One feature/fix per PR
- Include tests
- Update documentation if needed
- Code review required
- All tests must pass

## Code Review Guidelines

### What to Look For
1. **Functionality:** Does it work as intended?
2. **Readability:** Is the code easy to understand?
3. **Maintainability:** Will this be easy to modify later?
4. **Performance:** Are there any performance issues?
5. **Security:** Are there any security vulnerabilities?
6. **Testing:** Are there adequate tests?

### Review Process
1. Reviewer checks code against standards
2. Reviewer tests the functionality
3. Reviewer suggests improvements
4. Author addresses feedback
5. Reviewer approves when satisfied

## Performance Guidelines

### Frontend Performance
- Lazy load components and routes
- Optimize images and assets
- Minimize bundle size
- Use virtualization for long lists

### Backend Performance
- Optimize database queries
- Use caching where appropriate
- Implement pagination for large datasets
- Use async operations for I/O

### Monitoring
- Track page load times
- Monitor API response times
- Alert on error rates
- Log performance metrics

---
*Version: 1.0*
*Last Updated: December 2, 2026*