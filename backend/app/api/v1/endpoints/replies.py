"""
Replies endpoints — list generated replies, generate a new one via Gemini.
The frontend plays the reply text through browser SpeechSynthesis
(Google Cloud TTS can be plugged in later via GOOGLE_TTS_ENABLED).
"""
import logging
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.agents.gemini_agent import gemini_agent
from app.core.exceptions import NotFoundError, ValidationError
from app.db.models.generated_reply import GeneratedReply
from app.db.models.message import Message
from app.db.models.user import User
from app.db.session import get_db
from app.api.v1.deps import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter()

VALID_TONES = {"professional", "friendly", "empathetic", "formal", "casual"}


def _serialize(r: GeneratedReply) -> dict:
    return {
        "id": r.id,
        "message_id": r.message_id,
        "reply_text": r.reply_text,
        "tone": r.tone,
        "language": r.language,
        "generation_confidence": r.generation_confidence,
        "generation_model": r.generation_model,
        "response_type": r.response_type,
        "delivery_status": r.delivery_status,
        "user_rating": r.user_rating,
        "was_edited": r.was_edited,
        "created_at": r.created_at.isoformat() if r.created_at else None,
    }


@router.get("/")
async def list_replies(
    message_id: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(GeneratedReply).where(GeneratedReply.user_id == user.id)
    if message_id:
        query = query.where(GeneratedReply.message_id == message_id)

    total = (
        await db.execute(select(func.count()).select_from(query.subquery()))
    ).scalar_one()
    rows = (
        await db.execute(
            query.order_by(desc(GeneratedReply.created_at))
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()

    return {
        "replies": [_serialize(r) for r in rows],
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.post("/generate", status_code=status.HTTP_201_CREATED)
async def generate_reply(
    body: dict,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """
    Generate a contextual reply for a message using Gemini.
    Body: {"message_id": str, "tone": str?, "language": str?}
    """
    message_id = body.get("message_id")
    if not message_id:
        raise ValidationError("message_id is required")
    tone = body.get("tone", "professional")
    language = body.get("language", "en")
    if tone not in VALID_TONES:
        raise ValidationError(f"Invalid tone '{tone}'")

    result = await db.execute(
        select(Message)
        .options(selectinload(Message.transcription), selectinload(Message.analysis))
        .where(Message.id == message_id, Message.user_id == user.id)
    )
    message = result.scalar_one_or_none()
    if not message:
        raise NotFoundError("Message not found")

    transcription_text = message.transcription.text if message.transcription else ""
    if not transcription_text:
        raise ValidationError("Message has no transcription to reply to")

    summary = message.analysis.summary if message.analysis else ""

    gen = await gemini_agent.generate_reply(
        transcription_text=transcription_text,
        summary=summary,
        tone=tone,
        language=language,
    )
    if not gen.get("reply_text"):
        raise ValidationError(gen.get("error", "Reply generation failed"))

    reply = GeneratedReply(
        id=str(uuid.uuid4()),
        message_id=message.id,
        user_id=user.id,
        analysis_id=message.analysis.id if message.analysis else None,
        reply_text=gen["reply_text"],
        tone=tone,
        language=language,
        generation_confidence=gen.get("confidence", 0.0),
        generation_model=gen.get("model"),
        response_type="generated",
        delivery_status="draft",
    )
    db.add(reply)
    await db.commit()
    await db.refresh(reply)

    return {
        "reply": _serialize(reply),
        "is_demo": gen.get("is_demo", False),
        "processing_time_ms": gen.get("processing_time_ms"),
    }


@router.patch("/{reply_id}")
async def update_reply(
    reply_id: str,
    body: dict,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(GeneratedReply).where(
            GeneratedReply.id == reply_id, GeneratedReply.user_id == user.id
        )
    )
    reply = result.scalar_one_or_none()
    if not reply:
        raise NotFoundError("Reply not found")

    if "reply_text" in body:
        reply.reply_text = str(body["reply_text"])
        reply.was_edited = True
    if "delivery_status" in body and body["delivery_status"] in {"draft", "sent"}:
        reply.delivery_status = body["delivery_status"]
    if "user_rating" in body:
        reply.user_rating = int(body["user_rating"])

    await db.commit()
    return _serialize(reply)
