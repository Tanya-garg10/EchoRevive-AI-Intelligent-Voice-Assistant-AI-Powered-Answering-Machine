from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid

from app.db.session import Base

class ConversationHistory(Base):
    __tablename__ = "conversation_histories"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    
    # Conversation identification
    conversation_id = Column(String(255), nullable=False, index=True)
    title = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)
    
    # Primary contact information
    contact_name = Column(String(255), nullable=False)
    contact_phone = Column(String(50), nullable=True)
    contact_email = Column(String(255), nullable=True)
    
    # Conversation metadata
    conversation_type = Column(String(100), nullable=False)  # business, personal, customer_service, appointment
    category = Column(String(100), nullable=True)
    tags = Column(JSON, nullable=True)
    
    # Status and timeline
    status = Column(String(50), default="active")  # active, resolved, archived, closed
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    last_activity_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    archived_at = Column(DateTime(timezone=True), nullable=True)
    
    # Statistics
    message_count = Column(Integer, default=0)
    task_count = Column(Integer, default=0)
    reply_count = Column(Integer, default=0)
    
    # AI analysis summary
    primary_intent = Column(String(100), nullable=True)
    overall_sentiment = Column(String(50), nullable=True)
    average_priority = Column(String(50), nullable=True)
    
    # Engagement metrics
    average_response_time = Column(Integer, nullable=True)  # in minutes
    engagement_score = Column(Integer, nullable=True)  # 1-100
    satisfaction_score = Column(Integer, nullable=True)  # 1-100
    
    # Business context
    account_manager = Column(String(255), nullable=True)
    deal_value = Column(Float, nullable=True)
    deal_stage = Column(String(100), nullable=True)
    
    # Priority tracking
    priority = Column(String(50), default="normal")  # critical, high, normal, low
    escalation_level = Column(Integer, default=0)
    escalated_at = Column(DateTime(timezone=True), nullable=True)
    escalated_to = Column(UUID(as_uuid=True), nullable=True)
    
    # Conversation flow
    current_stage = Column(String(100), nullable=True)  # introduction, discovery, negotiation, closing, follow_up
    next_action = Column(Text, nullable=True)
    next_action_due = Column(DateTime(timezone=True), nullable=True)
    
    # Context preservation
    context_summary = Column(Text, nullable=True)
    key_points = Column(JSON, nullable=True)
    decisions_made = Column(JSON, nullable=True)
    action_items = Column(JSON, nullable=True)
    
    # Quality and review
    quality_score = Column(Integer, nullable=True)  # 1-100
    review_notes = Column(Text, nullable=True)
    reviewed_by = Column(UUID(as_uuid=True), nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Relationship management
    relationship_strength = Column(Integer, nullable=True)  # 1-100
    relationship_stage = Column(String(100), nullable=True)  # new, developing, established, strategic
    
    # Search optimization
    search_keywords = Column(JSON, nullable=True)
    topic_clusters = Column(JSON, nullable=True)
    
    # Privacy and compliance
    is_confidential = Column(Boolean, default=False)
    compliance_level = Column(String(50), nullable=True)  # standard, sensitive, confidential
    data_retention_date = Column(DateTime(timezone=True), nullable=True)
    
    # Flags
    is_starred = Column(Boolean, default=False)
    is_pinned = Column(Boolean, default=False)
    is_template = Column(Boolean, default=False)
    has_attachments = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="conversations")
    
    def __repr__(self):
        return f"<ConversationHistory(id={self.id}, conversation_id={self.conversation_id}, contact={self.contact_name})>"