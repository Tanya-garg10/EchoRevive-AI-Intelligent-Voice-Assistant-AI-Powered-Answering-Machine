from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from app.db.session import Base


def _uuid():
    return str(uuid.uuid4())


class ConversationHistory(Base):
    __tablename__ = "conversation_histories"

    id      = Column(String(36), primary_key=True, default=_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False, index=True)

    # Identification
    conversation_id = Column(String(255), nullable=False, index=True)
    title           = Column(String(500), nullable=True)
    description     = Column(Text,        nullable=True)

    # Contact
    contact_name  = Column(String(255), nullable=False, default="Unknown")
    contact_phone = Column(String(50),  nullable=True)
    contact_email = Column(String(255), nullable=True)

    # Metadata
    conversation_type = Column(String(100), default="business")
    category          = Column(String(100), nullable=True)
    tags              = Column(JSON,        nullable=True)
    status            = Column(String(50),  default="active")

    # Statistics
    message_count = Column(Integer, default=0)
    task_count    = Column(Integer, default=0)
    reply_count   = Column(Integer, default=0)

    # AI summary
    primary_intent    = Column(String(100), nullable=True)
    overall_sentiment = Column(String(50),  nullable=True)
    context_summary   = Column(Text,        nullable=True)
    key_points        = Column(JSON,        nullable=True)
    action_items      = Column(JSON,        nullable=True)

    # Priority
    priority = Column(String(50), default="normal")

    # Timestamps
    started_at       = Column(DateTime(timezone=True), server_default=func.now())
    last_activity_at = Column(DateTime(timezone=True), server_default=func.now())
    created_at       = Column(DateTime(timezone=True), server_default=func.now())
    updated_at       = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="conversations")

    def __repr__(self):
        return f"<ConversationHistory(id={self.id}, contact={self.contact_name})>"
