from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid

from app.db.session import Base

class GeneratedReply(Base):
    __tablename__ = "generated_replies"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    message_id = Column(UUID(as_uuid=True), ForeignKey("messages.id"), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    task_id = Column(UUID(as_uuid=True), ForeignKey("tasks.id"), nullable=True, index=True)
    analysis_id = Column(UUID(as_uuid=True), ForeignKey("message_analyses.id"), nullable=False, index=True)
    
    # Reply content
    reply_text = Column(Text, nullable=False)
    tone = Column(String(50), nullable=False)  # professional, friendly, urgent, empathetic, casual
    language = Column(String(50), default="en")
    
    # Generation information
    generation_confidence = Column(Float, nullable=False)
    generation_model = Column(String(100), nullable=True)
    generation_prompt = Column(Text, nullable=True)
    generation_temperature = Column(Float, nullable=True)
    generation_tokens = Column(Integer, nullable=True)
    
    # Response types
    response_type = Column(String(100), nullable=False)  # acknowledgment, follow_up, appointment, information, apology
    includes_call_to_action = Column(Boolean, default=False)
    includes_questions = Column(Boolean, default=False)
    includes_confirmations = Column(Boolean, default=False)
    
    # Delivery information
    delivery_method = Column(String(100), nullable=True)  # email, sms, voicemail, internal
    delivery_status = Column(String(50), default="draft")  # draft, scheduled, sent, delivered, failed
    
    # Scheduling
    scheduled_for = Column(DateTime(timezone=True), nullable=True)
    sent_at = Column(DateTime(timezone=True), nullable=True)
    delivered_at = Column(DateTime(timezone=True), nullable=True)
    
    # Feedback and quality
    quality_score = Column(Integer, nullable=True)  # 1-100
    relevance_score = Column(Integer, nullable=True)  # 1-100
    appropriateness_score = Column(Integer, nullable=True)  # 1-100
    
    # User interaction
    user_rating = Column(Integer, nullable=True)  # 1-5 stars
    user_feedback = Column(Text, nullable=True)
    was_edited = Column(Boolean, default=False)
    edit_notes = Column(Text, nullable=True)
    
    # Context preservation
    context_summary = Column(Text, nullable=True)
    original_message_summary = Column(Text, nullable=True)
    conversation_history = Column(JSON, nullable=True)  # Previous messages in conversation
    
    # Metadata
    tags = Column(JSON, nullable=True)
    categories = Column(JSON, nullable=True)
    sentiment = Column(String(50), nullable=True)  # positive, neutral, negative
    
    # Response length
    character_count = Column(Integer, nullable=True)
    word_count = Column(Integer, nullable=True)
    estimated_read_time = Column(Integer, nullable=True)  # in seconds
    
    # Flags
    is_template = Column(Boolean, default=False)
    template_name = Column(String(255), nullable=True)
    is_approved = Column(Boolean, default=False)
    approved_by = Column(UUID(as_uuid=True), nullable=True)
    approved_at = Column(DateTime(timezone=True), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    message = relationship("Message")
    user = relationship("User", back_populates="replies")
    task = relationship("Task", back_populates="generated_reply")
    analysis = relationship("MessageAnalysis")
    
    def __repr__(self):
        return f"<GeneratedReply(id={self.id}, response_type={self.response_type}, confidence={self.generation_confidence})>"