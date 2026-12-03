from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from app.db.session import Base


def _uuid():
    return str(uuid.uuid4())


class MessageAnalysis(Base):
    __tablename__ = "message_analyses"

    id               = Column(String(36), primary_key=True, default=_uuid)
    message_id       = Column(String(36), ForeignKey("messages.id"),      nullable=False, index=True, unique=True)
    transcription_id = Column(String(36), ForeignKey("transcriptions.id"), nullable=False, index=True)

    # Intent
    primary_intent    = Column(String(100), nullable=False, default="unknown")
    intent_confidence = Column(Float,       nullable=False, default=0.0)
    secondary_intents = Column(JSON, nullable=True)
    intent_categories = Column(JSON, nullable=True)

    # Priority
    priority            = Column(String(50), nullable=False, default="normal")
    priority_confidence = Column(Float,      nullable=False, default=0.0)
    priority_reasons    = Column(JSON, nullable=True)
    urgency_score       = Column(Integer, nullable=True)   # 1-100

    # Sentiment
    sentiment          = Column(String(50), nullable=True)
    sentiment_score    = Column(Float,      nullable=True)   # -1 to 1
    emotion            = Column(String(50), nullable=True)
    emotion_confidence = Column(Float,      nullable=True)

    # AI-generated summary
    summary = Column(Text, nullable=True)

    # Entity Extraction
    named_entities = Column(JSON, nullable=True)   # people, orgs, locations
    key_phrases    = Column(JSON, nullable=True)
    topics         = Column(JSON, nullable=True)

    # Date/Time
    mentioned_dates     = Column(JSON, nullable=True)
    mentioned_times     = Column(JSON, nullable=True)
    mentioned_durations = Column(JSON, nullable=True)

    # Calls-to-action
    ctas        = Column(JSON, nullable=True)
    commitments = Column(JSON, nullable=True)
    requests    = Column(JSON, nullable=True)

    # Suggested response
    suggested_response = Column(Text, nullable=True)
    response_tone      = Column(String(50), nullable=True)

    # Quality (from Quality Review Agent)
    quality_score      = Column(Float,   nullable=True)   # 0-1
    quality_issues     = Column(JSON,    nullable=True)
    clarity_score      = Column(Integer, nullable=True)   # 1-100
    coherence_score    = Column(Integer, nullable=True)
    completeness_score = Column(Integer, nullable=True)

    # Pipeline trace
    processing_chain = Column(JSON, nullable=True)   # list of agent execution records

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    message       = relationship("Message",       back_populates="analysis")
    transcription = relationship("Transcription")

    def __repr__(self):
        return f"<MessageAnalysis(id={self.id}, intent={self.primary_intent}, priority={self.priority})>"
