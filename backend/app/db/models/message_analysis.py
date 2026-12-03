from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid

from app.db.session import Base

class MessageAnalysis(Base):
    __tablename__ = "message_analyses"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    message_id = Column(UUID(as_uuid=True), ForeignKey("messages.id"), nullable=False, index=True, unique=True)
    transcription_id = Column(UUID(as_uuid=True), ForeignKey("transcriptions.id"), nullable=False, index=True)
    
    # Intent Detection
    primary_intent = Column(String(100), nullable=False)
    intent_confidence = Column(Float, nullable=False)
    secondary_intents = Column(JSON, nullable=True)  # Array of other possible intents with confidences
    intent_categories = Column(JSON, nullable=True)  # Array of categories
    
    # Priority Analysis
    priority = Column(String(50), nullable=False)  # critical, high, normal, low
    priority_confidence = Column(Float, nullable=False)
    priority_reasons = Column(JSON, nullable=True)  # Array of reasons for priority
    urgency_score = Column(Integer, nullable=True)  # 1-100 scale
    
    # Sentiment Analysis
    sentiment = Column(String(50), nullable=True)  # positive, negative, neutral, mixed
    sentiment_score = Column(Float, nullable=True)  # -1 to 1
    emotion = Column(String(50), nullable=True)  # happy, angry, sad, etc.
    emotion_confidence = Column(Float, nullable=True)
    
    # Entity Extraction
    named_entities = Column(JSON, nullable=True)  # People, organizations, locations
    key_phrases = Column(JSON, nullable=True)  # Important phrases extracted
    topics = Column(JSON, nullable=True)  # Topics identified
    
    # Date/Time Information
    mentioned_dates = Column(JSON, nullable=True)
    mentioned_times = Column(JSON, nullable=True)
    mentioned_durations = Column(JSON, nullable=True)
    
    # Call-to-Action Detection
    ctas = Column(JSON, nullable=True)  # Call to actions detected
    commitments = Column(JSON, nullable=True)  # Commitments made by speaker
    requests = Column(JSON, nullable=True)  # Requests made by speaker
    
    # Quality Metrics
    clarity_score = Column(Integer, nullable=True)  # 1-100
    coherence_score = Column(Integer, nullable=True)  # 1-100
    completeness_score = Column(Integer, nullable=True)  # 1-100
    
    # Agent Processing Information
    processing_agent = Column(String(100), nullable=True)
    agent_version = Column(String(100), nullable=True)
    processing_chain = Column(JSON, nullable=True)  # Which agents processed this
    
    # Review Information
    review_status = Column(String(50), default="pending")  # pending, reviewed, approved, rejected
    review_notes = Column(Text, nullable=True)
    reviewed_by = Column(UUID(as_uuid=True), nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    message = relationship("Message", back_populates="analysis")
    transcription = relationship("Transcription")
    
    def __repr__(self):
        return f"<MessageAnalysis(id={self.id}, message_id={self.message_id}, intent={self.primary_intent}, priority={self.priority})>"