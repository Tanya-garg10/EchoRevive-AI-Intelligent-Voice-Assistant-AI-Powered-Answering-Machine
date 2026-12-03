from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid

from app.db.session import Base

class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    message_id = Column(UUID(as_uuid=True), ForeignKey("messages.id"), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    analysis_id = Column(UUID(as_uuid=True), ForeignKey("message_analyses.id"), nullable=False, index=True)
    
    # Task information
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    task_type = Column(String(100), nullable=False)  # follow_up, callback, appointment, information, action
    
    # Priority and status
    priority = Column(String(50), nullable=False)  # critical, high, normal, low
    status = Column(String(50), default="pending")  # pending, in_progress, completed, cancelled
    
    # Dates and deadlines
    due_date = Column(DateTime(timezone=True), nullable=True)
    start_date = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    reminder_sent_at = Column(DateTime(timezone=True), nullable=True)
    
    # Contact information
    contact_name = Column(String(255), nullable=True)
    contact_phone = Column(String(50), nullable=True)
    contact_email = Column(String(255), nullable=True)
    
    # Location information
    location = Column(String(500), nullable=True)
    is_virtual = Column(Boolean, default=False)
    
    # Task metadata
    estimated_duration = Column(Integer, nullable=True)  # in minutes
    actual_duration = Column(Integer, nullable=True)  # in minutes
    complexity_score = Column(Integer, nullable=True)  # 1-10
    
    # AI extraction information
    extraction_confidence = Column(Float, nullable=False)
    extraction_source = Column(Text, nullable=True)  # Which part of transcription generated this
    extraction_method = Column(String(100), nullable=True)  # manual, ai_auto, ai_assisted
    
    # Additional context
    context_notes = Column(Text, nullable=True)
    related_documents = Column(JSON, nullable=True)  # Array of document references
    dependencies = Column(JSON, nullable=True)  # Array of task IDs this depends on
    
    # Assignment
    assigned_to = Column(UUID(as_uuid=True), nullable=True)
    assigned_by = Column(UUID(as_uuid=True), nullable=True)
    assigned_at = Column(DateTime(timezone=True), nullable=True)
    
    # Progress tracking
    progress_percentage = Column(Integer, default=0)  # 0-100
    progress_notes = Column(Text, nullable=True)
    last_progress_update = Column(DateTime(timezone=True), nullable=True)
    
    # Flags
    is_recurring = Column(Boolean, default=False)
    recurrence_pattern = Column(String(100), nullable=True)  # daily, weekly, monthly, custom
    parent_task_id = Column(UUID(as_uuid=True), nullable=True)  # For recurring tasks
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    message = relationship("Message", back_populates="tasks")
    user = relationship("User", back_populates="tasks")
    analysis = relationship("MessageAnalysis")
    generated_reply = relationship("GeneratedReply", back_populates="task", uselist=False)
    
    def __repr__(self):
        return f"<Task(id={self.id}, title={self.title}, priority={self.priority}, status={self.status})>"