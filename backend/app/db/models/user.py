from sqlalchemy import Column, String, DateTime, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from app.db.session import Base


def _uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id            = Column(String(36), primary_key=True, default=_uuid)
    email         = Column(String(255), unique=True, index=True, nullable=False)
    name          = Column(String(255), nullable=False)
    password_hash = Column(String(255), nullable=False)

    # Profile
    avatar_url   = Column(String(500), nullable=True)
    phone_number = Column(String(50),  nullable=True)
    timezone     = Column(String(50),  default="UTC")

    # Preferences
    email_notifications = Column(Boolean, default=True)
    push_notifications  = Column(Boolean, default=True)
    voice_preference    = Column(String(50), default="en-US")

    # AI settings
    default_tone          = Column(String(50), default="professional")
    auto_extract_tasks    = Column(Boolean, default=True)
    auto_generate_replies = Column(Boolean, default=True)

    # Status
    is_active   = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    is_demo     = Column(Boolean, default=False)

    # Timestamps
    created_at    = Column(DateTime(timezone=True), server_default=func.now())
    updated_at    = Column(DateTime(timezone=True), onupdate=func.now())
    last_login_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    messages      = relationship("Message",             back_populates="user")
    tasks         = relationship("Task",                back_populates="user")
    replies       = relationship("GeneratedReply",      back_populates="user")
    conversations = relationship("ConversationHistory", back_populates="user")

    def __repr__(self):
        return f"<User(id={self.id}, email={self.email})>"
