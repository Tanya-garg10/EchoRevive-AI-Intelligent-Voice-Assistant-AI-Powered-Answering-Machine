from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from app.db.session import Base


def _uuid():
    return str(uuid.uuid4())


class Transcription(Base):
    __tablename__ = "transcriptions"

    id         = Column(String(36), primary_key=True, default=_uuid)
    message_id = Column(String(36), ForeignKey("messages.id"), nullable=False, index=True, unique=True)

    # Content
    text     = Column(Text,       nullable=False)
    language = Column(String(50), default="en")

    # Confidence
    overall_confidence  = Column(Float, nullable=False, default=0.0)
    word_confidences    = Column(JSON, nullable=True)
    segment_confidences = Column(JSON, nullable=True)

    # Timing
    word_timestamps    = Column(JSON, nullable=True)
    segment_timestamps = Column(JSON, nullable=True)

    # Processing
    engine          = Column(String(100), default="groq_whisper")
    model_version   = Column(String(100), nullable=True)
    processing_time = Column(Integer,     nullable=True)   # ms

    # Flags
    has_profanity        = Column(Boolean, default=False)
    has_sensitive_content = Column(Boolean, default=False)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    message = relationship("Message", back_populates="transcription")

    def __repr__(self):
        return f"<Transcription(id={self.id}, confidence={self.overall_confidence})>"
