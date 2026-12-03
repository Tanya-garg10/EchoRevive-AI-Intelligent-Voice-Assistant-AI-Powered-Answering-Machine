from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List
from datetime import datetime
from uuid import UUID


# Base schemas
class UserBase(BaseModel):
    email: EmailStr
    name: str
    phone_number: Optional[str] = None
    timezone: str = "UTC"


# Create schemas
class UserCreate(UserBase):
    password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str
    
    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'password' in values and v != values['password']:
            raise ValueError('Passwords do not match')
        return v


# Update schemas
class UserUpdate(BaseModel):
    name: Optional[str] = None
    phone_number: Optional[str] = None
    timezone: Optional[str] = None
    avatar_url: Optional[str] = None
    email_notifications: Optional[bool] = None
    push_notifications: Optional[bool] = None
    voice_preference: Optional[str] = None
    default_tone: Optional[str] = None
    auto_extract_tasks: Optional[bool] = None
    auto_generate_replies: Optional[bool] = None


# Response schemas
class User(UserBase):
    id: UUID
    avatar_url: Optional[str]
    email_notifications: bool
    push_notifications: bool
    voice_preference: str
    default_tone: str
    auto_extract_tasks: bool
    auto_generate_replies: bool
    is_active: bool
    is_verified: bool
    is_demo: bool
    created_at: datetime
    updated_at: datetime
    last_login_at: Optional[datetime]
    
    class Config:
        from_attributes = True


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: UUID
    email: str
    is_demo: bool = False


class UserStats(BaseModel):
    total_messages: int = 0
    unread_messages: int = 0
    total_tasks: int = 0
    pending_tasks: int = 0
    average_response_time: Optional[int] = None  # in minutes
    resurrection_score: Optional[int] = None  # 0-100


class UserWithStats(User):
    stats: Optional[UserStats] = None


# Preferences schemas
class UserPreferences(BaseModel):
    email_notifications: bool
    push_notifications: bool
    voice_preference: str
    default_tone: str
    auto_extract_tasks: bool
    auto_generate_replies: bool