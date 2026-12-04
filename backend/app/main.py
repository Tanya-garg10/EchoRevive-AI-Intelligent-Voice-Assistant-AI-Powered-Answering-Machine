from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import inspect, text
import logging
from contextlib import asynccontextmanager

from app.core.config import settings
from app.api.v1.api import api_router
from app.db.session import engine, Base
from app.core.exceptions import EchoReviveException

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting EchoRevive AI API server...")
    
    # Create database tables
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database tables created successfully")
    except Exception as e:
        logger.warning(f"Failed to create database tables: {e}")
        logger.info("Database initialization skipped - will work in demo mode")

    # Add columns that were introduced after tables already existed
    # (create_all does not ALTER existing tables)
    try:
        async with engine.begin() as conn:
            def _add_missing_columns(sync_conn):
                insp = inspect(sync_conn)
                for table in Base.metadata.sorted_tables:
                    if not insp.has_table(table.name):
                        continue
                    existing = {c["name"] for c in insp.get_columns(table.name)}
                    for col in table.columns:
                        if col.name not in existing:
                            col_type = col.type.compile(sync_conn.dialect)
                            sync_conn.execute(
                                text(f'ALTER TABLE "{table.name}" ADD COLUMN "{col.name}" {col_type}')
                            )
                            logger.info(f"Added missing column {table.name}.{col.name}")
            await conn.run_sync(_add_missing_columns)
    except Exception as e:
        logger.warning(f"Column migration check failed: {e}")
    
    yield
    
    # Shutdown
    logger.info("Shutting down EchoRevive AI API server...")
    try:
        await engine.dispose()
    except:
        pass

# Create FastAPI app
app = FastAPI(
    title="EchoRevive AI API",
    description="AI-powered answering machine that transforms voice messages into actionable intelligence",
    version="1.0.0",
    docs_url="/api/docs" if settings.DEBUG else None,
    redoc_url="/api/redoc" if settings.DEBUG else None,
    openapi_url="/api/openapi.json" if settings.DEBUG else None,
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Trusted hosts middleware
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=settings.allowed_hosts_list,
)

# Global exception handler
@app.exception_handler(EchoReviveException)
async def echorevive_exception_handler(request: Request, exc: EchoReviveException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.error_code,
                "message": exc.message,
                "details": exc.details,
            }
        },
    )

@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": "HTTP_ERROR",
                "message": exc.detail,
                "details": {},
            }
        },
    )

@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "An internal server error occurred",
                "details": {"error": str(exc)} if settings.DEBUG else {},
            }
        },
    )

# Health check endpoint
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "EchoRevive AI API",
        "version": "1.0.0",
        "timestamp": "2026-12-02T22:20:00Z",
    }

# Include API routes
app.include_router(api_router, prefix="/api/v1")

@app.get("/")
async def root():
    return {
        "message": "Welcome to EchoRevive AI API",
        "description": "AI-powered answering machine that transforms voice messages into actionable intelligence",
        "version": "1.0.0",
        "docs": "/api/docs" if settings.DEBUG else None,
        "health": "/health",
    }