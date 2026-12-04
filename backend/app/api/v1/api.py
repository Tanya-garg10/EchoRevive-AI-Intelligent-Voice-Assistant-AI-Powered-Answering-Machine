from fastapi import APIRouter
from app.api.v1.endpoints import auth, messages, tasks, replies, dashboard, conversations, agents

api_router = APIRouter()

# Include all endpoint routers
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(messages.router, prefix="/messages", tags=["messages"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["tasks"])
api_router.include_router(replies.router, prefix="/replies", tags=["replies"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(conversations.router, prefix="/conversations", tags=["conversations"])
api_router.include_router(agents.router, prefix="/agents", tags=["agents"])