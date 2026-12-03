from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid

from app.db.session import Base

class Transcription(Base):
    __tablename__ = "transcriptions"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    message_id = Column(UUID(as_uuid=True), ForeignKey("messages.id"), nullable=False, index=True, unique=True)
    
    # Transcription content
    text = Column(Text, nullable=False)
    language = Column(String(50), default="en")
    dialect = Column(String(50), nullable=True)
    
    # Confidence metrics
    overall_confidence = Column(Float, nullable=False)
    word_confidences = Column(JSON, nullable=True)  # Array of per-word confidence scores
    segment_confidences = Column(JSON, nullable=True)  # Array of per-segment confidence scores
    
    # Timing information
    word_timestamps = Column(JSON, nullable=True)  # Array of word start/end times
    segment_timestamps = Column(JSON, nullable=True)  # Array of segment start/end times
    
    # Processing information
    engine = Column(String(100), default="google_speech")  # google_speech, whisper, custom
    model_version = Column(String(100), nullable=True)
    processing_time = Column(Integer, nullable=True)  # in milliseconds
    
    # Speaker diarization (if available)
    speaker_count = Column(Integer, nullable=True)
    speaker_labels = Column(JSON, nullable=True)  # Array of speaker labels for segments
    
    # Status
    is_verified = Column(Boolean, default=False)
    verification_notes = Column(Text, nullable=True)
    verification_by = Column(UUID(as_uuid=True), nullable=True)
    verification_at = Column(DateTime(timezone=True), nullable=True)
    
    # Flags
    has_profanity = Column(Boolean, default=False)
    has_sensitive_content = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    message = relationship("Message", back_populates="transcription")
    
    def __repr__(self):
        return f"<Transcription(id={self.id}, message_id={self.message_id}, confidence={self.overall_confidence})>"