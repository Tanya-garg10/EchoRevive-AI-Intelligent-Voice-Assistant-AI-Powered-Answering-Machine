from typing import Any, Dict, Optional

class EchoReviveException(Exception):
    """Base exception for EchoRevive application."""
    
    def __init__(
        self,
        message: str,
        error_code: str = "INTERNAL_ERROR",
        status_code: int = 500,
        details: Optional[Dict[str, Any]] = None,
    ):
        self.message = message
        self.error_code = error_code
        self.status_code = status_code
        self.details = details or {}
        super().__init__(self.message)

class AuthenticationError(EchoReviveException):
    """Authentication related errors."""
    
    def __init__(
        self,
        message: str = "Authentication failed",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            error_code="AUTHENTICATION_ERROR",
            status_code=401,
            details=details,
        )

class AuthorizationError(EchoReviveException):
    """Authorization related errors."""
    
    def __init__(
        self,
        message: str = "Not authorized to perform this action",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            error_code="AUTHORIZATION_ERROR",
            status_code=403,
            details=details,
        )

class ValidationError(EchoReviveException):
    """Data validation errors."""
    
    def __init__(
        self,
        message: str = "Validation failed",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            error_code="VALIDATION_ERROR",
            status_code=422,
            details=details,
        )

class NotFoundError(EchoReviveException):
    """Resource not found errors."""
    
    def __init__(
        self,
        message: str = "Resource not found",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            error_code="NOT_FOUND",
            status_code=404,
            details=details,
        )

class AudioProcessingError(EchoReviveException):
    """Audio processing errors."""
    
    def __init__(
        self,
        message: str = "Failed to process audio file",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            error_code="AUDIO_PROCESSING_ERROR",
            status_code=422,
            details=details,
        )

class TranscriptionError(EchoReviveException):
    """Transcription errors."""
    
    def __init__(
        self,
        message: str = "Failed to transcribe audio",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            error_code="TRANSCRIPTION_ERROR",
            status_code=422,
            details=details,
        )

class AIProcessingError(EchoReviveException):
    """AI processing errors."""
    
    def __init__(
        self,
        message: str = "AI processing failed",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            error_code="AI_PROCESSING_ERROR",
            status_code=422,
            details=details,
        )

class RateLimitError(EchoReviveException):
    """Rate limiting errors."""
    
    def __init__(
        self,
        message: str = "Rate limit exceeded",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            error_code="RATE_LIMIT_EXCEEDED",
            status_code=429,
            details=details,
        )