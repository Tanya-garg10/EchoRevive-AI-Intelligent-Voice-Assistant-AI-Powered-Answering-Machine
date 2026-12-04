"""
Tasks endpoints — list AI-extracted tasks, update status.
"""
import logging
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundError, ValidationError
from app.db.models.message_analysis import MessageAnalysis
from app.db.models.task import Task
from app.db.models.user import User
from app.db.session import get_db
from app.api.v1.deps import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter()

VALID_STATUSES = {"todo", "in_progress", "done", "cancelled"}
VALID_PRIORITIES = {"critical", "high", "normal", "low"}


def _serialize(t: Task) -> dict:
    return {
        "id": t.id,
        "message_id": t.message_id,
        "title": t.title,
        "description": t.description,
        "task_type": t.task_type,
        "priority": t.priority,
        "status": t.status,
        "due_date": t.due_date.isoformat() if t.due_date else None,
        "completed_at": t.completed_at.isoformat() if t.completed_at else None,
        "contact_name": t.contact_name,
        "contact_phone": t.contact_phone,
        "contact_email": t.contact_email,
        "extraction_confidence": t.extraction_confidence,
        "extraction_source": t.extraction_source,
        "created_at": t.created_at.isoformat() if t.created_at else None,
    }


@router.get("/")
async def list_tasks(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    priority: Optional[str] = Query(default=None),
    task_type: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(Task).where(Task.user_id == user.id)
    if status_filter:
        query = query.where(Task.status == status_filter)
    if priority:
        query = query.where(Task.priority == priority)
    if task_type:
        query = query.where(Task.task_type == task_type)

    total = (
        await db.execute(select(func.count()).select_from(query.subquery()))
    ).scalar_one()

    # Done tasks sink to the bottom
    priority_order = {"critical": 0, "high": 1, "normal": 2, "low": 3}
    rows = (
        await db.execute(
            query.order_by(Task.status == "done", desc(Task.created_at))
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()

    # Sort by priority client-visible order (cheap in Python for page-sized lists)
    rows = sorted(rows, key=lambda t: (priority_order.get(t.priority, 9), t.status == "done"))

    return {
        "tasks": [_serialize(t) for t in rows],
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.patch("/{task_id}")
async def update_task(
    task_id: str,
    body: dict,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Task).where(Task.id == task_id, Task.user_id == user.id)
    )
    task = result.scalar_one_or_none()
    if not task:
        raise NotFoundError("Task not found")

    if "status" in body:
        new_status = body["status"]
        if new_status not in VALID_STATUSES:
            raise ValidationError(f"Invalid status '{new_status}'")
        task.status = new_status
        task.completed_at = datetime.utcnow() if new_status == "done" else None
    if "priority" in body:
        if body["priority"] not in VALID_PRIORITIES:
            raise ValidationError(f"Invalid priority '{body['priority']}'")
        task.priority = body["priority"]
    if "title" in body:
        task.title = str(body["title"])[:500]
    if "description" in body:
        task.description = body["description"]

    await db.commit()
    return _serialize(task)


class TaskCreate(BaseModel):
    title: str
    message_id: Optional[str] = None
    description: Optional[str] = None
    priority: str = "normal"
    task_type: str = "action"
    due_date: Optional[str] = None


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_task(
    body: TaskCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Create a task manually. Links to a message when message_id is provided."""
    if body.priority not in VALID_PRIORITIES:
        raise ValidationError(f"Invalid priority '{body.priority}'")

    message_id = body.message_id
    contact_name = contact_phone = contact_email = None
    analysis_id = None

    if message_id:
        from app.db.models.message import Message
        msg = (
            await db.execute(
                select(Message).where(Message.id == message_id, Message.user_id == user.id)
            )
        ).scalar_one_or_none()
        if not msg:
            raise NotFoundError("Message not found")
        contact_name = msg.sender_name
        contact_phone = msg.sender_phone
        contact_email = msg.sender_email
        analysis = (
            await db.execute(
                select(MessageAnalysis).where(MessageAnalysis.message_id == message_id)
            )
        ).scalar_one_or_none()
        analysis_id = analysis.id if analysis else None
    else:
        message_id = "manual"

    due = None
    if body.due_date:
        try:
            due = datetime.fromisoformat(body.due_date.replace("Z", "+00:00"))
        except ValueError:
            raise ValidationError("Invalid due_date format (use ISO 8601)")

    task = Task(
        message_id=message_id,
        user_id=user.id,
        analysis_id=analysis_id,
        title=body.title[:500],
        description=body.description,
        task_type=body.task_type,
        priority=body.priority,
        status="todo",
        due_date=due,
        contact_name=contact_name,
        contact_phone=contact_phone,
        contact_email=contact_email,
        extraction_confidence=0.0,
        extraction_source="manual",
    )
    db.add(task)
    await db.commit()
    await db.refresh(task)
    return _serialize(task)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    task = (
        await db.execute(
            select(Task).where(Task.id == task_id, Task.user_id == user.id)
        )
    ).scalar_one_or_none()
    if not task:
        raise NotFoundError("Task not found")
    await db.delete(task)
    await db.commit()
