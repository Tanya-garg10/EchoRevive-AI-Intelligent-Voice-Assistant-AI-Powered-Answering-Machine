"""
Transcription Agent — Groq Whisper API
Converts audio files to text with confidence scores and language detection.
Falls back to a demo transcription when no API key is configured.
"""
import asyncio
import logging
import time
from pathlib import Path
from typing import Optional

from app.core.config import settings

logger = logging.getLogger(__name__)


class TranscriptionResult:
    def __init__(
        self,
        text: str,
        language: str,
        confidence: float,
        model_version: str,
        processing_time_ms: int,
        segments: Optional[list] = None,
        is_demo: bool = False,
    ):
        self.text = text
        self.language = language
        self.confidence = confidence
        self.model_version = model_version
        self.processing_time_ms = processing_time_ms
        self.segments = segments or []
        self.is_demo = is_demo

    def to_dict(self) -> dict:
        return {
            "text": self.text,
            "language": self.language,
            "confidence": self.confidence,
            "model_version": self.model_version,
            "processing_time_ms": self.processing_time_ms,
            "segments": self.segments,
            "is_demo": self.is_demo,
        }


class TranscriptionAgent:
    """
    Agent 1: Transcription
    Uses Groq Whisper API for fast, accurate speech-to-text.
    """

    NAME = "TranscriptionAgent"
    VERSION = "1.0.0"

    def __init__(self):
        self._client = None

    def _get_client(self):
        """Lazy-init Groq client so the app starts even without a key."""
        if self._client is None:
            if not settings.GROQ_API_KEY:
                return None
            try:
                from groq import Groq
                self._client = Groq(api_key=settings.GROQ_API_KEY)
            except Exception as e:
                logger.error(f"[{self.NAME}] Failed to initialise Groq client: {e}")
                return None
        return self._client

    async def transcribe(self, audio_path: str) -> TranscriptionResult:
        """
        Transcribe an audio file.
        Returns a real Groq result when the key is set,
        otherwise returns a clearly-labelled demo result.
        """
        start = time.time()
        client = self._get_client()

        if client is None:
            logger.warning(f"[{self.NAME}] GROQ_API_KEY not set — using demo transcription.")
            return self._demo_result(audio_path, int((time.time() - start) * 1000))

        # Run the blocking Groq call in a thread so we don't block the event loop
        try:
            result = await asyncio.get_event_loop().run_in_executor(
                None, self._call_groq, client, audio_path
            )
            elapsed_ms = int((time.time() - start) * 1000)
            return self._parse_groq_response(result, elapsed_ms)
        except Exception as e:
            logger.error(f"[{self.NAME}] Groq API error: {e}")
            # Graceful fallback — don't crash the pipeline
            elapsed_ms = int((time.time() - start) * 1000)
            return self._error_result(str(e), elapsed_ms)

    # ── private helpers ──────────────────────────────────────────────────────

    def _call_groq(self, client, audio_path: str):
        """Synchronous Groq call executed in a thread."""
        with open(audio_path, "rb") as f:
            return client.audio.transcriptions.create(
                file=(Path(audio_path).name, f),
                model=settings.GROQ_STT_MODEL,
                response_format="verbose_json",
                temperature=0.0,
            )

    def _parse_groq_response(self, response, elapsed_ms: int) -> TranscriptionResult:
        text     = getattr(response, "text", "").strip()
        language = getattr(response, "language", "en") or "en"
        segments = []

        raw_segments = getattr(response, "segments", None) or []
        for seg in raw_segments:
            segments.append({
                "id":    getattr(seg, "id", 0),
                "start": getattr(seg, "start", 0.0),
                "end":   getattr(seg, "end", 0.0),
                "text":  getattr(seg, "text", "").strip(),
            })

        # Groq verbose_json doesn't expose per-segment confidence directly;
        # derive a proxy from segment avg_logprob when available.
        avg_logprob = None
        if raw_segments:
            probs = [getattr(s, "avg_logprob", None) for s in raw_segments]
            probs = [p for p in probs if p is not None]
            if probs:
                import math
                avg_logprob = sum(probs) / len(probs)

        confidence = round(math.exp(avg_logprob), 4) if avg_logprob is not None else 0.90

        logger.info(
            f"[{self.NAME}] Transcribed {len(text)} chars, lang={language}, "
            f"confidence={confidence:.2f}, {elapsed_ms}ms"
        )
        return TranscriptionResult(
            text=text,
            language=language,
            confidence=confidence,
            model_version=settings.GROQ_STT_MODEL,
            processing_time_ms=elapsed_ms,
            segments=segments,
            is_demo=False,
        )

    def _demo_result(self, audio_path: str, elapsed_ms: int) -> TranscriptionResult:
        filename = Path(audio_path).stem
        demo_text = (
            "Hi, this is John calling from Acme Corporation. "
            "I wanted to follow up on the proposal we discussed last week. "
            "Could you please send it over by Friday? "
            "Also, we'd like to schedule a call to go through the pricing details. "
            "Please call me back at extension 4421. Thanks!"
        )
        return TranscriptionResult(
            text=demo_text,
            language="en",
            confidence=0.95,
            model_version="demo",
            processing_time_ms=elapsed_ms,
            segments=[],
            is_demo=True,
        )

    def _error_result(self, error: str, elapsed_ms: int) -> TranscriptionResult:
        return TranscriptionResult(
            text=f"[Transcription failed: {error}]",
            language="en",
            confidence=0.0,
            model_version=settings.GROQ_STT_MODEL,
            processing_time_ms=elapsed_ms,
            segments=[],
            is_demo=False,
        )


# Module-level singleton
transcription_agent = TranscriptionAgent()
