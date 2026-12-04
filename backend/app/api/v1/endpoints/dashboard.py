"""
Dashboard endpoints — real aggregate stats from the database.
"""
import logging
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import select, func, case, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models.message import Message
from app.db.models.task import Task
from app.db.models.user import User
from app.db.session import get_db
from app.api.v1.deps import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/stats")
async def get_dashboard_stats(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    base = select(func.count(Message.id)).where(
        Message.user_id == user.id, Message.is_deleted == False  # noqa: E712
    )

    total_messages = (await db.execute(base)).scalar_one()
    unread_messages = (
        await db.execute(base.where(Message.status == "unread"))
    ).scalar_one()
    critical_priority = (
        await db.execute(base.where(Message.priority == "critical"))
    ).scalar_one()
    high_priority = (
        await db.execute(base.where(Message.priority == "high"))
    ).scalar_one()
    processing = (
        await db.execute(
            base.where(Message.processing_status.in_(["pending", "processing"]))
        )
    ).scalar_one()
    failed = (
        await db.execute(base.where(Message.processing_status == "failed"))
    ).scalar_one()

    task_base = select(func.count(Task.id)).where(Task.user_id == user.id)
    tasks_pending = (
        await db.execute(task_base.where(Task.status.in_(["todo", "in_progress"])))
    ).scalar_one()
    tasks_done = (
        await db.execute(task_base.where(Task.status == "done"))
    ).scalar_one()
    tasks_critical = (
        await db.execute(
            task_base.where(Task.priority == "critical", Task.status != "done")
        )
    ).scalar_one()

    # Messages per day for the last 7 days
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    daily = (
        await db.execute(
            select(
                func.date(Message.created_at).label("day"),
                func.count(Message.id).label("count"),
            )
            .where(Message.user_id == user.id, Message.created_at >= seven_days_ago)
            .group_by(func.date(Message.created_at))
            .order_by(func.date(Message.created_at))
        )
    ).all()

    # Priority distribution
    dist = (
        await db.execute(
            select(Message.priority, func.count(Message.id))
            .where(Message.user_id == user.id, Message.is_deleted == False)  # noqa: E712
            .group_by(Message.priority)
        )
    ).all()

    # Intent distribution (top intents)
    intents = (
        await db.execute(
            select(Message.ai_intent, func.count(Message.id))
            .where(
                Message.user_id == user.id,
                Message.is_deleted == False,  # noqa: E712
                Message.ai_intent.isnot(None),
            )
            .group_by(Message.ai_intent)
            .order_by(desc(func.count(Message.id)))
            .limit(6)
        )
    ).all()

    avg_confidence = (
        await db.execute(
            select(func.avg(Message.ai_confidence)).where(
                Message.user_id == user.id,
                Message.is_deleted == False,  # noqa: E712
                Message.ai_confidence.isnot(None),
            )
        )
    ).scalar_one()

    return {
        "total_messages": total_messages,
        "unread_messages": unread_messages,
        "critical_priority": critical_priority,
        "high_priority": high_priority,
        "processing": processing,
        "failed": failed,
        "tasks_pending": tasks_pending,
        "tasks_done": tasks_done,
        "tasks_critical": tasks_critical,
        "avg_confidence": round(float(avg_confidence) * 100, 1) if avg_confidence else 0.0,
        "priority_distribution": {p or "normal": c for p, c in dist},
        "intent_distribution": {i: c for i, c in intents if i},
        "messages_last_7_days": [
            {"date": str(day), "count": count} for day, count in daily
        ],
    }


@router.get("/recent")
async def get_recent_activity(
    limit: int = 10,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Recent messages for the dashboard feed."""
    rows = (
        await db.execute(
            select(Message)
            .where(Message.user_id == user.id, Message.is_deleted == False)  # noqa: E712
            .order_by(desc(Message.created_at))
            .limit(limit)
        )
    ).scalars().all()
    return {
        "messages": [
            {
                "id": m.id,
                "sender_name": m.sender_name,
                "title": m.title,
                "summary": m.summary,
                "priority": m.priority,
                "status": m.status,
                "ai_intent": m.ai_intent,
                "created_at": m.created_at.isoformat() if m.created_at else None,
            }
            for m in rows
        ]
    }


@router.get("/analytics")
async def get_analytics(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Extended analytics for the Analytics page."""
    msg_base = select(Message).where(
        Message.user_id == user.id, Message.is_deleted == False  # noqa: E712
    )

    total = (await db.execute(select(func.count(Message.id)).select_from(msg_base.subquery()))).scalar_one()
    processed = (
        await db.execute(
            select(func.count(Message.id)).select_from(
                msg_base.where(Message.processing_status == "completed").subquery()
            )
        )
    ).scalar_one()
    failed = (
        await db.execute(
            select(func.count(Message.id)).select_from(
                msg_base.where(Message.processing_status == "failed").subquery()
            )
        )
    ).scalar_one()

    # Task stats
    task_total = (
        await db.execute(select(func.count(Task.id)).where(Task.user_id == user.id))
    ).scalar_one()
    task_done = (
        await db.execute(
            select(func.count(Task.id)).where(Task.user_id == user.id, Task.status == "done")
        )
    ).scalar_one()

    # Sentiment distribution
    sentiments = (
        await db.execute(
            select(Message.ai_sentiment, func.count(Message.id))
            .where(Message.user_id == user.id, Message.is_deleted == False, Message.ai_sentiment.isnot(None))  # noqa: E712
            .group_by(Message.ai_sentiment)
        )
    ).all()

    # Status distribution
    statuses = (
        await db.execute(
            select(Message.status, func.count(Message.id))
            .where(Message.user_id == user.id, Message.is_deleted == False)  # noqa: E712
            .group_by(Message.status)
        )
    ).all()

    # Avg audio duration
    avg_dur = (
        await db.execute(
            select(func.avg(Message.audio_duration)).where(
                Message.user_id == user.id, Message.is_deleted == False  # noqa: E712
            )
        )
    ).scalar_one()

    # Daily activity for last 30 days
    thirty_ago = datetime.utcnow() - timedelta(days=30)
    daily = (
        await db.execute(
            select(func.date(Message.created_at).label("day"), func.count(Message.id).label("count"))
            .where(Message.user_id == user.id, Message.created_at >= thirty_ago, Message.is_deleted == False)  # noqa: E712
            .group_by(func.date(Message.created_at))
            .order_by(func.date(Message.created_at))
        )
    ).all()

    return {
        "total_messages": total,
        "processed_messages": processed,
        "failed_messages": failed,
        "processing_success_rate": round(processed / total * 100, 1) if total else 0.0,
        "task_total": task_total,
        "task_done": task_done,
        "task_completion_rate": round(task_done / task_total * 100, 1) if task_total else 0.0,
        "avg_audio_duration_seconds": round(float(avg_dur), 1) if avg_dur else 0.0,
        "sentiment_distribution": {s: c for s, c in sentiments if s},
        "status_distribution": {s: c for s, c in statuses if s},
        "messages_last_30_days": [{"date": str(d), "count": c} for d, c in daily],
    }
