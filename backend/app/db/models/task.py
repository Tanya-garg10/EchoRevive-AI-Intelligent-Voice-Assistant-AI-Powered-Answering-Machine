from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from app.db.session import Base


def _uuid():
    return str(uuid.uuid4())


class Task(Base):
    __tablename__ = "tasks"

    id          = Column(String(36), primary_key=True, default=_uuid)
    message_id  = Column(String(36), ForeignKey("messages.id"),         nullable=False, index=True)
    user_id     = Column(String(36), ForeignKey("users.id"),            nullable=False, index=True)
    analysis_id = Column(String(36), ForeignKey("message_analyses.id"), nullable=True,  index=True)

    # Content
    title       = Column(String(500), nullable=False)
    description = Column(Text,        nullable=True)
    task_type   = Column(String(100), default="action")   # follow_up, callback, appointment, action

    # Priority & status
    priority = Column(String(50), nullable=False, default="normal")   # critical, high, normal, low
    status   = Column(String(50), default="todo")                     # todo, in_progress, done, cancelled

    # Dates
    due_date     = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    # Contact
    contact_name  = Column(String(255), nullable=True)
    contact_phone = Column(String(50),  nullable=True)
    contact_email = Column(String(255), nullable=True)

    # AI metadata
    extraction_confidence = Column(Float,  nullable=False, default=0.0)
    extraction_source     = Column(Text,   nullable=True)   # snippet from transcription

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    message  = relationship("Message",         back_populates="tasks")
    user     = relationship("User",            back_populates="tasks")
    analysis = relationship("MessageAnalysis")

    def __repr__(self):
        return f"<Task(id={self.id}, title={self.title!r}, status={self.status})>"
