"""Agent monitoring endpoints — real pipeline execution data."""

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

import logging

from app.core.config import settings
from app.db.session import get_db
from app.db.models.message import Message
from app.db.models.message_analysis import MessageAnalysis
from app.db.models.user import User
from app.api.v1.deps import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/status")
async def agents_status(current_user: User = Depends(get_current_user)):
    """Report which AI services are configured and available."""
    transcription_configured = bool(settings.GROQ_API_KEY)
    gemini_configured = bool(settings.GEMINI_API_KEY)

    agents = [
        {
            "id": "transcription",
            "name": "Transcription Agent",
            "description": "Converts audio to text using Groq Whisper",
            "status": "online" if transcription_configured else "demo",
            "configured": transcription_configured,
            "model": settings.GROQ_STT_MODEL if transcription_configured else None,
            "note": None if transcription_configured else "GROQ_API_KEY not set — demo transcription used",
        },
        {
            "id": "intent",
            "name": "Intent Agent",
            "description": "Classifies caller intent via Gemini",
            "status": "online" if gemini_configured else "offline",
            "configured": gemini_configured,
            "model": settings.GEMINI_MODEL if gemini_configured else None,
            "note": None if gemini_configured else "GEMINI_API_KEY not set",
        },
        {
            "id": "priority",
            "name": "Priority Agent",
            "description": "Determines urgency level via Gemini + deterministic rules",
            "status": "online" if gemini_configured else "offline",
            "configured": gemini_configured,
            "model": settings.GEMINI_MODEL if gemini_configured else None,
            "note": None,
        },
        {
            "id": "extraction",
            "name": "Extraction Agent",
            "description": "Extracts tasks, entities and dates via Gemini",
            "status": "online" if gemini_configured else "offline",
            "configured": gemini_configured,
            "model": settings.GEMINI_MODEL if gemini_configured else None,
            "note": None,
        },
        {
            "id": "response",
            "name": "Response Agent",
            "description": "Generates contextual replies via Gemini",
            "status": "online" if gemini_configured else "offline",
            "configured": gemini_configured,
            "model": settings.GEMINI_MODEL if gemini_configured else None,
            "note": None,
        },
        {
            "id": "quality",
            "name": "Quality Agent",
            "description": "Validates outputs; captures errors for review",
            "status": "online",
            "configured": True,
            "model": None,
            "note": "Deterministic validation",
        },
    ]

    return {
        "agents": agents,
        "pipeline": "audio → transcription → intent → priority → extraction → response → quality",
    }


@router.get("/executions")
async def agent_executions(
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return real pipeline execution records stored on message analyses."""
    stmt = (
        select(MessageAnalysis, Message)
        .join(Message, Message.id == MessageAnalysis.message_id)
        .where(Message.user_id == current_user.id)
        .order_by(MessageAnalysis.created_at.desc())
        .limit(min(limit, 100))
    )
    result = await db.execute(stmt)
    rows = result.all()

    executions = []
    for analysis, message in rows:
        chain = analysis.processing_chain or []
        executions.append({
            "message_id": message.id,
            "sender": message.sender_name or message.sender_phone or "Unknown",
            "priority": analysis.priority,
            "intent": analysis.primary_intent,
            "status": "completed" if chain else "unknown",
            "summary": analysis.summary,
            "created_at": analysis.created_at.isoformat() if analysis.created_at else None,
            "agents": [
                {
                    "agent": step.get("agent"),
                    "status": step.get("status"),
                    "duration_ms": step.get("duration_ms"),
                    "model": step.get("model"),
                    "error": step.get("error"),
                    "output_preview": step.get("output"),
                }
                for step in chain
            ],
        })

    return {"executions": executions, "total": len(executions)}
