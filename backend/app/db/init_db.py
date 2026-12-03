import asyncio
import sys
from pathlib import Path

# Add parent directory to path to import app modules
sys.path.append(str(Path(__file__).parent.parent.parent))

from app.db.session import engine
from app.db.models import Base

async def init_db():
    """Initialize the database by creating all tables."""
    print("Creating database tables...")
    
    async with engine.begin() as conn:
        # Drop all tables (for development only)
        # await conn.run_sync(Base.metadata.drop_all)
        
        # Create all tables
        await conn.run_sync(Base.metadata.create_all)
    
    print("Database tables created successfully!")
    
    # Import all models to ensure they're registered with SQLAlchemy
    from app.db.models import (
        User, Message, Transcription, 
        MessageAnalysis, Task, GeneratedReply, 
        ConversationHistory
    )
    print(f"Models registered: {len(Base.metadata.tables)} tables")

async def drop_db():
    """Drop all database tables (for development)."""
    print("Dropping all database tables...")
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    
    print("Database tables dropped successfully!")

async def reset_db():
    """Reset database by dropping and recreating all tables."""
    await drop_db()
    await init_db()

if __name__ == "__main__":
    # Run database initialization
    asyncio.run(init_db())