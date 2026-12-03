from datetime import datetime, timedelta
from typing import Optional, Tuple
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from passlib.context import CryptContext
from jose import JWTError, jwt

from app.db.models.user import User
from app.schemas.auth import UserCreate, UserLogin, TokenData
from app.core.config import settings
from app.core.exceptions import AuthenticationError, NotFoundError

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class AuthService:
    def __init__(self):
        self.secret_key = settings.SECRET_KEY
        self.algorithm = settings.ALGORITHM
    
    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """Verify a plain password against a hashed password."""
        return pwd_context.verify(plain_password, hashed_password)
    
    def get_password_hash(self, password: str) -> str:
        """Hash a password."""
        return pwd_context.hash(password)
    
    def create_access_token(self, data: dict, expires_delta: Optional[timedelta] = None) -> str:
        """Create a JWT access token."""
        to_encode = data.copy()
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        
        to_encode.update({"exp": expire, "type": "access"})
        encoded_jwt = jwt.encode(to_encode, self.secret_key, algorithm=self.algorithm)
        return encoded_jwt
    
    def create_refresh_token(self, data: dict) -> str:
        """Create a JWT refresh token."""
        to_encode = data.copy()
        expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        to_encode.update({"exp": expire, "type": "refresh"})
        encoded_jwt = jwt.encode(to_encode, self.secret_key, algorithm=self.algorithm)
        return encoded_jwt
    
    def verify_token(self, token: str) -> TokenData:
        """Verify and decode a JWT token."""
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            user_id = payload.get("sub")
            email = payload.get("email")
            token_type = payload.get("type")
            
            if user_id is None or email is None:
                raise AuthenticationError("Invalid token")
            
            if token_type not in ["access", "refresh"]:
                raise AuthenticationError("Invalid token type")
            
            return TokenData(user_id=user_id, email=email)
        except JWTError:
            raise AuthenticationError("Could not validate credentials")
    
    async def authenticate_user(self, db: AsyncSession, email: str, password: str) -> User:
        """Authenticate a user with email and password."""
        result = await db.execute(
            select(User).where(User.email == email, User.is_active == True)
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise AuthenticationError("Invalid credentials")
        
        if not self.verify_password(password, user.password_hash):
            raise AuthenticationError("Invalid credentials")
        
        # Update last login time
        user.last_login_at = datetime.utcnow()
        await db.commit()
        
        return user
    
    async def create_user(self, db: AsyncSession, user_data: UserCreate) -> User:
        """Create a new user."""
        # Check if user already exists
        result = await db.execute(
            select(User).where(User.email == user_data.email)
        )
        existing_user = result.scalar_one_or_none()
        
        if existing_user:
            raise AuthenticationError("User with this email already exists")
        
        # Create new user
        user = User(
            id=uuid.uuid4(),
            email=user_data.email,
            name=user_data.name,
            password_hash=self.get_password_hash(user_data.password),
            is_active=True,
            is_verified=False,
            is_demo=False,
            created_at=datetime.utcnow(),
        )
        
        db.add(user)
        await db.commit()
        await db.refresh(user)
        
        return user
    
    async def get_user_by_id(self, db: AsyncSession, user_id: str) -> User:
        """Get a user by ID."""
        result = await db.execute(
            select(User).where(User.id == uuid.UUID(user_id), User.is_active == True)
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise NotFoundError("User not found")
        
        return user
    
    async def get_user_by_email(self, db: AsyncSession, email: str) -> User:
        """Get a user by email."""
        result = await db.execute(
            select(User).where(User.email == email, User.is_active == True)
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise NotFoundError("User not found")
        
        return user
    
    async def create_demo_user(self, db: AsyncSession) -> User:
        """Create a demo user."""
        demo_email = settings.DEMO_USER_EMAIL
        
        # Check if demo user already exists
        result = await db.execute(
            select(User).where(User.email == demo_email)
        )
        demo_user = result.scalar_one_or_none()
        
        if demo_user:
            # Update last login time
            demo_user.last_login_at = datetime.utcnow()
            await db.commit()
            return demo_user
        
        # Create new demo user
        demo_user = User(
            id=uuid.uuid4(),
            email=demo_email,
            name="Demo User",
            password_hash=self.get_password_hash("demo_password_123!"),
            is_active=True,
            is_verified=True,
            is_demo=True,
            created_at=datetime.utcnow(),
            last_login_at=datetime.utcnow(),
        )
        
        db.add(demo_user)
        await db.commit()
        await db.refresh(demo_user)
        
        return demo_user

# Create auth service instance
auth_service = AuthService()