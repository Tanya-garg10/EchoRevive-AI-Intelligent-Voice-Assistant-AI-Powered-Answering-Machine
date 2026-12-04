"""
Conversations endpoints — messages grouped by contact.
"""
import logging
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func, desc, case
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models.message import Message
from app.db.models.task import Task
from app.db.models.transcription import Transcription
from app.db.models.user import User
from app.db.session import get_db
from app.api.v1.deps import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/")
async def list_conversations(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Group messages by sender contact."""
    contact_expr = func.coalesce(
        Message.sender_name, Message.sender_phone, Message.sender_email, "Unknown"
    )

    grouped = (
        await db.execute(
            select(
                contact_expr.label("contact"),
                func.count(Message.id).label("message_count"),
                func.max(Message.created_at).label("last_message_at"),
                func.sum(case((Message.status == "unread", 1), else_=0)).label("unread"),
                func.max(Message.priority).label("top_priority"),
            )
            .where(Message.user_id == user.id, Message.is_deleted == False)  # noqa: E712
            .group_by(contact_expr)
            .order_by(desc("last_message_at"))
        )
    ).all()

    # Attach task counts per contact via a second query
    task_counts = dict(
        (
            await db.execute(
                select(
                    func.coalesce(Task.contact_name, "Unknown"),
                    func.count(Task.id),
                )
                .where(Task.user_id == user.id, Task.status != "done")
                .group_by(func.coalesce(Task.contact_name, "Unknown"))
            )
        ).all()
    )

    conversations = [
        {
            "contact": contact,
            "message_count": msg_count,
            "last_message_at": last_at.isoformat() if last_at else None,
            "unread_count": unread or 0,
            "top_priority": top_pri,
            "open_tasks": task_counts.get(contact, 0),
        }
        for contact, msg_count, last_at, unread, top_pri in grouped
    ]

    total = len(conversations)
    start = (page - 1) * page_size
    return {
        "conversations": conversations[start : start + page_size],
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.get("/search")
async def search_memory(
    q: str = Query(..., min_length=1),
    limit: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Search conversation memory across message summaries, titles, senders and transcriptions."""
    like = f"%{q}%"
    from sqlalchemy.orm import selectinload

    rows = (
        await db.execute(
            select(Message)
            .options(selectinload(Message.transcription))
            .where(
                Message.user_id == user.id,
                Message.is_deleted == False,  # noqa: E712
                (
                    Message.title.ilike(like)
                    | Message.summary.ilike(like)
                    | Message.sender_name.ilike(like)
                    | Message.ai_intent.ilike(like)
                ),
            )
            .order_by(desc(Message.created_at))
            .limit(limit)
        )
    ).scalars().all()

    # Also match transcription text
    t_rows = (
        await db.execute(
            select(Message)
            .join(Transcription, Transcription.message_id == Message.id)
            .options(selectinload(Message.transcription))
            .where(
                Message.user_id == user.id,
                Message.is_deleted == False,  # noqa: E712
                Transcription.text.ilike(like),
            )
            .order_by(desc(Message.created_at))
            .limit(limit)
        )
    ).scalars().all()

    seen = {m.id for m in rows}
    for m in t_rows:
        if m.id not in seen:
            rows.append(m)
            seen.add(m.id)

    return {
        "query": q,
        "results": [
            {
                "id": m.id,
                "contact": m.sender_name or m.sender_phone or m.sender_email or "Unknown",
                "title": m.title,
                "summary": m.summary,
                "priority": m.priority,
                "ai_intent": m.ai_intent,
                "transcript_snippet": (
                    m.transcription.text[:200] if m.transcription else None
                ),
                "created_at": m.created_at.isoformat() if m.created_at else None,
            }
            for m in rows[:limit]
        ],
        "total": len(rows),
    }


@router.get("/{contact}")
async def get_conversation(
    contact: str,
    limit: int = Query(default=50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """All messages for a single contact, newest first."""
    contact_expr = func.coalesce(
        Message.sender_name, Message.sender_phone, Message.sender_email, "Unknown"
    )
    rows = (
        await db.execute(
            select(Message)
            .where(
                Message.user_id == user.id,
                Message.is_deleted == False,  # noqa: E712
                contact_expr == contact,
            )
            .order_by(desc(Message.created_at))
            .limit(limit)
        )
    ).scalars().all()

    return {
        "contact": contact,
        "messages": [
            {
                "id": m.id,
                "title": m.title,
                "summary": m.summary,
                "priority": m.priority,
                "status": m.status,
                "ai_intent": m.ai_intent,
                "created_at": m.created_at.isoformat() if m.created_at else None,
            }
            for m in rows
        ],
        "total": len(rows),
    }
