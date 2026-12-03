from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from app.db.session import Base


def _uuid():
    return str(uuid.uuid4())


class Message(Base):
    __tablename__ = "messages"

    id      = Column(String(36), primary_key=True, default=_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False, index=True)

    # Audio
    audio_filename = Column(String(500), nullable=False)
    audio_url      = Column(String(1000), nullable=True)
    audio_duration = Column(Integer, nullable=False, default=0)   # seconds
    audio_size     = Column(Integer, nullable=False, default=0)   # bytes
    audio_format   = Column(String(50),  nullable=False, default="wav")

    # Sender
    sender_name  = Column(String(255), nullable=True)
    sender_phone = Column(String(50),  nullable=True)
    sender_email = Column(String(255), nullable=True)

    # Content
    title   = Column(String(255), nullable=True)
    summary = Column(Text, nullable=True)

    # Classification
    priority = Column(String(50), default="normal")   # critical, high, normal, low
    status   = Column(String(50), default="unread")   # unread, read, archived, deleted

    # Processing
    processing_status       = Column(String(50),  default="pending")   # pending, processing, completed, failed
    processing_error        = Column(Text,         nullable=True)
    processing_started_at   = Column(DateTime(timezone=True), nullable=True)
    processing_completed_at = Column(DateTime(timezone=True), nullable=True)

    # AI cache
    ai_confidence = Column(Float,  nullable=True)
    ai_intent     = Column(String(100), nullable=True)
    ai_sentiment  = Column(String(50),  nullable=True)
    ai_categories = Column(JSON, nullable=True)

    # Flags
    has_tasks        = Column(Boolean, default=False)
    requires_followup = Column(Boolean, default=False)
    is_important     = Column(Boolean, default=False)
    is_archived      = Column(Boolean, default=False)
    is_deleted       = Column(Boolean, default=False)

    # Timestamps
    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    updated_at  = Column(DateTime(timezone=True), onupdate=func.now())
    received_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user          = relationship("User",            back_populates="messages")
    transcription = relationship("Transcription",   back_populates="message", uselist=False)
    analysis      = relationship("MessageAnalysis", back_populates="message", uselist=False)
    tasks         = relationship("Task",            back_populates="message")
    replies       = relationship("GeneratedReply",  back_populates="message")

    def __repr__(self):
        return f"<Message(id={self.id}, sender={self.sender_name}, priority={self.priority})>"
