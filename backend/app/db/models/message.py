from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid

from app.db.session import Base

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    
    # Audio file information
    audio_filename = Column(String(500), nullable=False)
    audio_url = Column(String(1000), nullable=True)
    audio_duration = Column(Integer, nullable=False)  # in seconds
    audio_size = Column(Integer, nullable=False)  # in bytes
    audio_format = Column(String(50), nullable=False)
    
    # Sender information
    sender_name = Column(String(255), nullable=True)
    sender_phone = Column(String(50), nullable=True)
    sender_email = Column(String(255), nullable=True)
    
    # Message metadata
    title = Column(String(255), nullable=True)
    summary = Column(Text, nullable=True)
    priority = Column(String(50), default="normal")  # urgent, high, normal, low
    status = Column(String(50), default="unread")  # unread, read, archived, deleted
    
    # Processing information
    processing_status = Column(String(50), default="pending")  # pending, processing, completed, failed
    processing_started_at = Column(DateTime(timezone=True), nullable=True)
    processing_completed_at = Column(DateTime(timezone=True), nullable=True)
    processing_duration = Column(Integer, nullable=True)  # in seconds
    
    # AI analysis results (cached)
    ai_confidence = Column(Float, nullable=True)
    ai_intent = Column(String(100), nullable=True)
    ai_sentiment = Column(String(50), nullable=True)
    ai_categories = Column(JSON, nullable=True)
    
    # Tags and categorization
    tags = Column(JSON, nullable=True)
    category = Column(String(100), nullable=True)
    
    # Flags
    has_tasks = Column(Boolean, default=False)
    requires_followup = Column(Boolean, default=False)
    is_important = Column(Boolean, default=False)
    is_archived = Column(Boolean, default=False)
    is_deleted = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    received_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="messages")
    transcription = relationship("Transcription", back_populates="message", uselist=False)
    analysis = relationship("MessageAnalysis", back_populates="message", uselist=False)
    tasks = relationship("Task", back_populates="message")
    
    def __repr__(self):
        return f"<Message(id={self.id}, sender={self.sender_name}, priority={self.priority})>"