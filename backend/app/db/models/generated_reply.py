from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from app.db.session import Base


def _uuid():
    return str(uuid.uuid4())


class GeneratedReply(Base):
    __tablename__ = "generated_replies"

    id          = Column(String(36), primary_key=True, default=_uuid)
    message_id  = Column(String(36), ForeignKey("messages.id"),         nullable=False, index=True)
    user_id     = Column(String(36), ForeignKey("users.id"),            nullable=False, index=True)
    task_id     = Column(String(36), ForeignKey("tasks.id"),            nullable=True,  index=True)
    analysis_id = Column(String(36), ForeignKey("message_analyses.id"), nullable=True,  index=True)

    # Content
    reply_text = Column(Text,       nullable=False)
    tone       = Column(String(50), nullable=False, default="professional")
    language   = Column(String(50), default="en")

    # Generation metadata
    generation_confidence = Column(Float,       nullable=False, default=0.0)
    generation_model      = Column(String(100), nullable=True)

    # Response type
    response_type = Column(String(100), default="acknowledgment")

    # Delivery
    delivery_status = Column(String(50), default="draft")   # draft, sent

    # User feedback
    user_rating  = Column(Integer, nullable=True)
    was_edited   = Column(Boolean, default=False)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    message  = relationship("Message",  back_populates="replies")
    user     = relationship("User",     back_populates="replies")
    analysis = relationship("MessageAnalysis")

    def __repr__(self):
        return f"<GeneratedReply(id={self.id}, tone={self.tone})>"
