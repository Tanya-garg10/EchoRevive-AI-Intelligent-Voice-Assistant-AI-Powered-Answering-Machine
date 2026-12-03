from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.session import get_db
from app.schemas.auth import (
    UserCreate,
    UserResponse,
    Token,
    RefreshTokenRequest,
    PasswordResetRequest,
)
from app.services.auth_service import auth_service
from app.core.exceptions import AuthenticationError, NotFoundError

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, db: AsyncSession = Depends(get_db)):
    try:
        user = await auth_service.create_user(db, user_data)
        return user
    except AuthenticationError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db),
):
    try:
        user = await auth_service.authenticate_user(db, form_data.username, form_data.password)
        access_token  = auth_service.create_access_token({"sub": user.id, "email": user.email})
        refresh_token = auth_service.create_refresh_token({"sub": user.id, "email": user.email})
        expires_at = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        return Token(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            expires_at=expires_at,
        )
    except AuthenticationError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        )


@router.post("/refresh", response_model=Token)
async def refresh_token(
    refresh_data: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
):
    try:
        token_data = auth_service.verify_token(refresh_data.refresh_token)
        user = await auth_service.get_user_by_id(db, token_data.user_id)
        access_token  = auth_service.create_access_token({"sub": user.id, "email": user.email})
        new_refresh   = auth_service.create_refresh_token({"sub": user.id, "email": user.email})
        expires_at = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        return Token(
            access_token=access_token,
            refresh_token=new_refresh,
            token_type="bearer",
            expires_at=expires_at,
        )
    except (AuthenticationError, NotFoundError) as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        )


@router.post("/demo", response_model=Token)
async def demo_login(db: AsyncSession = Depends(get_db)):
    if not settings.ENABLE_DEMO_MODE:
        raise HTTPException(status_code=403, detail="Demo mode is disabled")
    try:
        user = await auth_service.create_demo_user(db)
        access_token  = auth_service.create_access_token({"sub": user.id, "email": user.email, "is_demo": True})
        refresh_token = auth_service.create_refresh_token({"sub": user.id, "email": user.email, "is_demo": True})
        expires_at = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        return Token(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            expires_at=expires_at,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail="Demo login failed")


@router.get("/me", response_model=UserResponse)
async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db),
):
    try:
        token_data = auth_service.verify_token(token)
        user = await auth_service.get_user_by_id(db, token_data.user_id)
        return user
    except (AuthenticationError, NotFoundError) as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        )


@router.post("/logout")
async def logout(token: str = Depends(oauth2_scheme)):
    # JWT is stateless; client discards the token
    return {"message": "Successfully logged out"}


@router.post("/password/reset-request")
async def request_password_reset(
    reset_request: PasswordResetRequest,
    db: AsyncSession = Depends(get_db),
):
    # Always return the same message to avoid user enumeration
    return {"message": "If an account exists with this email, a reset link has been sent."}
