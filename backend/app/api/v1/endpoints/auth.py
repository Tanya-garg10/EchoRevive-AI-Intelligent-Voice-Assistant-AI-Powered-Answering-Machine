from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.auth import (
    UserCreate, 
    UserResponse, 
    Token, 
    RefreshTokenRequest,
    PasswordResetRequest,
    PasswordResetConfirm,
)
from app.services.auth_service import auth_service
from app.core.exceptions import AuthenticationError, NotFoundError

router = APIRouter()

# OAuth2 scheme
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

@router.post("/register", response_model=UserResponse)
async def register(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Register a new user.
    """
    try:
        user = await auth_service.create_user(db, user_data)
        return user
    except AuthenticationError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Registration failed"
        )

@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db)
):
    """
    Login with email and password.
    """
    try:
        user = await auth_service.authenticate_user(db, form_data.username, form_data.password)
        
        # Create tokens
        access_token = auth_service.create_access_token(
            data={"sub": str(user.id), "email": user.email}
        )
        refresh_token = auth_service.create_refresh_token(
            data={"sub": str(user.id), "email": user.email}
        )
        
        # Calculate expiration time
        expires_at = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        
        return Token(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            expires_at=expires_at
        )
    except AuthenticationError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Login failed"
        )

@router.post("/refresh", response_model=Token)
async def refresh_token(
    refresh_data: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Refresh access token using refresh token.
    """
    try:
        # Verify refresh token
        token_data = auth_service.verify_token(refresh_data.refresh_token)
        
        # Get user
        user = await auth_service.get_user_by_id(db, token_data.user_id)
        
        # Create new access token
        access_token = auth_service.create_access_token(
            data={"sub": str(user.id), "email": user.email}
        )
        new_refresh_token = auth_service.create_refresh_token(
            data={"sub": str(user.id), "email": user.email}
        )
        
        expires_at = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        
        return Token(
            access_token=access_token,
            refresh_token=new_refresh_token,
            token_type="bearer",
            expires_at=expires_at
        )
    except (AuthenticationError, NotFoundError) as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Token refresh failed"
        )

@router.post("/demo", response_model=Token)
async def demo_login(
    db: AsyncSession = Depends(get_db)
):
    """
    Login as demo user.
    """
    if not settings.ENABLE_DEMO_MODE:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Demo mode is disabled"
        )
    
    try:
        user = await auth_service.create_demo_user(db)
        
        # Create tokens
        access_token = auth_service.create_access_token(
            data={"sub": str(user.id), "email": user.email, "is_demo": True}
        )
        refresh_token = auth_service.create_refresh_token(
            data={"sub": str(user.id), "email": user.email, "is_demo": True}
        )
        
        expires_at = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        
        return Token(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            expires_at=expires_at
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Demo login failed"
        )

@router.get("/me", response_model=UserResponse)
async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
):
    """
    Get current user information.
    """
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
async def logout(
    token: str = Depends(oauth2_scheme)
):
    """
    Logout user (client should discard tokens).
    """
    # In a real application, you might want to blacklist the token
    # For now, just return success - client should delete tokens
    return {"message": "Successfully logged out"}

@router.post("/password/reset-request")
async def request_password_reset(
    reset_request: PasswordResetRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Request password reset email.
    """
    try:
        # Check if user exists
        user = await auth_service.get_user_by_email(db, reset_request.email)
        
        # In a real application, send reset email here
        # For now, just return success
        
        return {
            "message": "If an account exists with this email, a reset link has been sent",
            "email": reset_request.email
        }
    except NotFoundError:
        # Don't reveal if user exists or not
        return {
            "message": "If an account exists with this email, a reset link has been sent",
            "email": reset_request.email
        }

@router.post("/password/reset")
async def reset_password(
    reset_data: PasswordResetConfirm,
    db: AsyncSession = Depends(get_db)
):
    """
    Reset password with token.
    """
    try:
        # Verify reset token (simplified - in real app, validate special reset token)
        # For now, just update password if token is valid
        # In real app: token_data = verify_reset_token(reset_data.token)
        
        # This is a simplified implementation
        # In production, you would validate a proper reset token
        
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Password reset not fully implemented"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token"
        )

# Import timedelta and settings
from datetime import timedelta
from app.core.config import settings