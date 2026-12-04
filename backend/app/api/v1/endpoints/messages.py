"""
Messages endpoints — upload audio, list, detail.

POST /messages/upload  → saves audio, creates Message, runs the AI pipeline
GET  /messages         → paginated list with analysis summary
GET  /messages/{id}    → full detail (transcription + analysis + tasks)
PATCH /messages/{id}   → update status (read/unread/archived)
"""
import logging
import os
import uuid
from datetime import datetime
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.agents.pipeline import ai_pipeline
from app.core.config import settings
from app.core.exceptions import NotFoundError, ValidationError
from app.db.models.message import Message
from app.db.models.task import Task
from app.db.models.user import User
from app.db.session import get_db
from app.api.v1.deps import get_current_user
from app.services.auth_service import auth_service

logger = logging.getLogger(__name__)
router = APIRouter()

ALLOWED_EXTENSIONS = {ext.lower() for ext in settings.ALLOWED_AUDIO_FORMATS}
MAX_BYTES = settings.MAX_FILE_SIZE_MB * 1024 * 1024


def _upload_dir() -> Path:
    path = Path(settings.UPLOAD_DIR)
    path.mkdir(parents=True, exist_ok=True)
    return path


def _serialize_message(m: Message) -> dict:
    a = m.analysis
    t = m.transcription
    return {
        "id": m.id,
        "audio_filename": m.audio_filename,
        "audio_url": m.audio_url,
        "audio_available": bool(
            m.audio_filename
            and (_upload_dir() / Path(m.audio_filename).name).exists()
        ),
        "audio_duration": m.audio_duration,
        "audio_format": m.audio_format,
        "sender_name": m.sender_name,
        "sender_phone": m.sender_phone,
        "title": m.title,
        "summary": m.summary or (a.summary if a else None),
        "priority": m.priority or (a.priority if a else "normal"),
        "status": m.status,
        "processing_status": m.processing_status,
        "processing_error": m.processing_error,
        "ai_intent": m.ai_intent or (a.primary_intent if a else None),
        "ai_confidence": m.ai_confidence or (a.intent_confidence if a else None),
        "ai_sentiment": m.ai_sentiment or (a.sentiment if a else None),
        "has_tasks": m.has_tasks,
        "requires_followup": m.requires_followup,
        "is_important": m.is_important,
        "transcription": (
            {
                "text": t.text,
                "language": t.language,
                "confidence": t.overall_confidence,
                "engine": t.engine,
            }
            if t else None
        ),
        "analysis": _serialize_analysis(a) if a else None,
        "task_count": len(m.tasks) if m.tasks else 0,
        "created_at": m.created_at.isoformat() if m.created_at else None,
        "received_at": m.received_at.isoformat() if m.received_at else None,
    }


def _serialize_analysis(a) -> dict:
    return {
        "primary_intent": a.primary_intent,
        "intent_confidence": a.intent_confidence,
        "priority": a.priority,
        "priority_confidence": a.priority_confidence,
        "priority_reasons": a.priority_reasons,
        "urgency_score": a.urgency_score,
        "sentiment": a.sentiment,
        "sentiment_score": a.sentiment_score,
        "emotion": a.emotion,
        "named_entities": a.named_entities,
        "key_phrases": a.key_phrases,
        "topics": a.topics,
        "mentioned_dates": a.mentioned_dates,
        "summary": a.summary,
        "suggested_response": a.suggested_response,
        "response_tone": a.response_tone,
        "quality_score": a.quality_score,
        "quality_issues": a.quality_issues,
        "processing_chain": a.processing_chain,
    }


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_message(
    audio: UploadFile = File(...),
    sender_name: Optional[str] = Form(default=None),
    sender_phone: Optional[str] = Form(default=None),
    sender_email: Optional[str] = Form(default=None),
    title: Optional[str] = Form(default=None),
    duration_seconds: Optional[int] = Form(default=0),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """
    Upload an audio file, persist it, then run the full AI pipeline:
    Groq Whisper transcription → Gemini analysis → tasks.
    Returns the enriched message once processing completes.
    """
    ext = Path(audio.filename or "audio.wav").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValidationError(
            f"Unsupported audio format '{ext}'. Allowed: {sorted(ALLOWED_EXTENSIONS)}"
        )

    content = await audio.read()
    if not content:
        raise ValidationError("Uploaded file is empty")
    if len(content) > MAX_BYTES:
        raise ValidationError(f"File exceeds {settings.MAX_FILE_SIZE_MB}MB limit")

    filename = f"{uuid.uuid4()}{ext}"
    file_path = _upload_dir() / filename
    with open(file_path, "wb") as f:
        f.write(content)

    message = Message(
        id=str(uuid.uuid4()),
        user_id=user.id,
        audio_filename=filename,
        audio_url=f"/api/v1/messages/audio/{filename}",
        audio_duration=duration_seconds or 0,
        audio_size=len(content),
        audio_format=ext.lstrip("."),
        sender_name=sender_name,
        sender_phone=sender_phone,
        sender_email=sender_email,
        title=title,
        status="unread",
        processing_status="pending",
    )
    db.add(message)
    await db.commit()
    await db.refresh(message)

    logger.info(f"[Messages] Uploaded message {message.id} ({len(content)} bytes)")

    # Run the AI pipeline synchronously so the client gets the full result.
    # For very large deployments this could be a background task instead.
    pipeline_result = await ai_pipeline.process(db, message, str(file_path))

    # Reload with relationships for serialization
    result = await db.execute(
        select(Message)
        .options(
            selectinload(Message.transcription),
            selectinload(Message.analysis),
            selectinload(Message.tasks),
        )
        .where(Message.id == message.id)
    )
    message = result.scalar_one()

    return {
        "success": pipeline_result.success,
        "message": _serialize_message(message),
        "pipeline": {
            "total_duration_ms": pipeline_result.total_duration_ms,
            "tasks_created": pipeline_result.tasks_created,
            "executions": [e.__dict__ for e in pipeline_result.executions],
            "error": pipeline_result.error,
        },
    }


@router.get("/audio/{filename}")
async def get_audio(
    filename: str,
    token: Optional[str] = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    """Serve an uploaded audio file for playback.

    Accepts the JWT via ?token= because <audio> elements cannot send
    Authorization headers.
    """
    if token:
        try:
            token_data = auth_service.verify_token(token)
            user = await auth_service.get_user_by_id(db, token_data.user_id)
        except Exception:
            raise HTTPException(status_code=401, detail="Invalid token")
    else:
        # Fall back to the standard dependency path (demo mode or header auth
        # handled by clients that can set headers, e.g. fetch).
        user = await get_current_user(token=None, db=db)

    # Prevent path traversal
    safe_name = Path(filename).name
    file_path = _upload_dir() / safe_name
    if not file_path.exists():
        raise NotFoundError("Audio file not found")
    return FileResponse(str(file_path))


@router.get("/")
async def list_messages(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    priority: Optional[str] = Query(default=None),
    intent: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = (
        select(Message)
        .options(
            selectinload(Message.transcription),
            selectinload(Message.analysis),
            selectinload(Message.tasks),
        )
        .where(Message.user_id == user.id, Message.is_deleted == False)  # noqa: E712
    )
    if status_filter:
        query = query.where(Message.status == status_filter)
    if priority:
        query = query.where(Message.priority == priority)
    if intent:
        query = query.where(Message.ai_intent == intent)
    if search:
        like = f"%{search}%"
        query = query.where(
            Message.title.ilike(like)
            | Message.summary.ilike(like)
            | Message.sender_name.ilike(like)
        )

    total = (
        await db.execute(select(func.count()).select_from(query.subquery()))
    ).scalar_one()

    rows = (
        await db.execute(
            query.order_by(desc(Message.created_at))
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()

    return {
        "messages": [_serialize_message(m) for m in rows],
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.get("/{message_id}")
async def get_message(
    message_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Message)
        .options(
            selectinload(Message.transcription),
            selectinload(Message.analysis),
            selectinload(Message.tasks),
        )
        .where(Message.id == message_id, Message.user_id == user.id)
    )
    message = result.scalar_one_or_none()
    if not message:
        raise NotFoundError("Message not found")

    # Mark as read on first detail view
    if message.status == "unread":
        message.status = "read"
        await db.commit()

    data = _serialize_message(message)
    data["tasks"] = [
        {
            "id": t.id,
            "title": t.title,
            "description": t.description,
            "task_type": t.task_type,
            "priority": t.priority,
            "status": t.status,
            "contact_name": t.contact_name,
            "contact_phone": t.contact_phone,
            "due_date": t.due_date.isoformat() if t.due_date else None,
            "extraction_confidence": t.extraction_confidence,
            "extraction_source": t.extraction_source,
        }
        for t in message.tasks
    ]
    return data


@router.patch("/{message_id}")
async def update_message(
    message_id: str,
    body: dict,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Message).where(Message.id == message_id, Message.user_id == user.id)
    )
    message = result.scalar_one_or_none()
    if not message:
        raise NotFoundError("Message not found")

    if "status" in body and body["status"] in {"unread", "read", "archived", "deleted"}:
        message.status = body["status"]
        if body["status"] == "deleted":
            message.is_deleted = True
    if "is_important" in body:
        message.is_important = bool(body["is_important"])
    await db.commit()
    return {"id": message.id, "status": message.status, "is_important": message.is_important}


@router.delete("/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_message(
    message_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Soft-delete a message and its audio file reference."""
    result = await db.execute(
        select(Message).where(Message.id == message_id, Message.user_id == user.id)
    )
    message = result.scalar_one_or_none()
    if not message:
        raise NotFoundError("Message not found")

    if message.audio_filename:
        audio_path = _upload_dir() / Path(message.audio_filename).name
        try:
            if audio_path.exists():
                audio_path.unlink()
        except OSError:
            logger.warning(f"[Messages] Could not delete audio file {audio_path}")

    message.is_deleted = True
    message.status = "deleted"
    await db.commit()
