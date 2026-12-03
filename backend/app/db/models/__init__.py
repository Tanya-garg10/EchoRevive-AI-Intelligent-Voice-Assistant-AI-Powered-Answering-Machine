# Import all models for SQLAlchemy to discover them
from .user import User
from .message import Message
from .transcription import Transcription
from .message_analysis import MessageAnalysis
from .task import Task
from .generated_reply import GeneratedReply
from .conversation_history import ConversationHistory

__all__ = [
    "User",
    "Message",
    "Transcription", 
    "MessageAnalysis",
    "Task",
    "GeneratedReply",
    "ConversationHistory"
]