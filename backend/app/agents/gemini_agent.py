"""
Gemini Intelligence Agent — Google Gemini API (google-genai SDK 3.x)
Runs the full analysis pipeline in one structured call:
  Intent → Priority → Summary → Entities → Tasks → Suggested Response → Quality
"""
import asyncio
import json
import logging
import re
import time
from typing import Optional

from app.core.config import settings

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Output data-classes (plain dicts, no Pydantic to keep deps light here)
# ---------------------------------------------------------------------------

class GeminiAnalysisResult:
    def __init__(
        self,
        summary: str,
        intent: str,
        intent_confidence: float,
        priority: str,
        priority_confidence: float,
        priority_reasons: list,
        urgency_score: int,
        sentiment: str,
        sentiment_score: float,
        emotion: str,
        named_entities: list,
        key_phrases: list,
        topics: list,
        mentioned_dates: list,
        tasks: list,
        suggested_response: str,
        response_tone: str,
        quality_score: float,
        quality_issues: list,
        processing_time_ms: int,
        is_demo: bool = False,
        raw_json: Optional[dict] = None,
    ):
        self.summary            = summary
        self.intent             = intent
        self.intent_confidence  = intent_confidence
        self.priority           = priority
        self.priority_confidence = priority_confidence
        self.priority_reasons   = priority_reasons
        self.urgency_score      = urgency_score
        self.sentiment          = sentiment
        self.sentiment_score    = sentiment_score
        self.emotion            = emotion
        self.named_entities     = named_entities
        self.key_phrases        = key_phrases
        self.topics             = topics
        self.mentioned_dates    = mentioned_dates
        self.tasks              = tasks
        self.suggested_response = suggested_response
        self.response_tone      = response_tone
        self.quality_score      = quality_score
        self.quality_issues     = quality_issues
        self.processing_time_ms = processing_time_ms
        self.is_demo            = is_demo
        self.raw_json           = raw_json or {}

    def to_dict(self) -> dict:
        return self.__dict__.copy()


# ---------------------------------------------------------------------------
# The agent
# ---------------------------------------------------------------------------

_SYSTEM_PROMPT = """You are EchoRevive AI, an expert voice-message intelligence engine.
Analyse the provided voicemail transcription and return ONLY a valid JSON object — no prose, no markdown fences.

Required JSON schema:
{
  "summary": "2-3 sentence plain-English summary",
  "intent": "one of: appointment|callback|complaint|follow_up|inquiry|information|personal|sales|support|urgent|other",
  "intent_confidence": 0.0-1.0,
  "priority": "one of: critical|high|normal|low",
  "priority_confidence": 0.0-1.0,
  "priority_reasons": ["reason1", "reason2"],
  "urgency_score": 1-100,
  "sentiment": "one of: positive|negative|neutral|mixed",
  "sentiment_score": -1.0 to 1.0,
  "emotion": "one of: calm|concerned|excited|frustrated|happy|neutral|stressed|urgent",
  "named_entities": [{"name": "...", "type": "PERSON|ORG|LOCATION|PHONE|EMAIL|DATE"}],
  "key_phrases": ["phrase1", "phrase2"],
  "topics": ["topic1", "topic2"],
  "mentioned_dates": ["natural-language date string"],
  "tasks": [
    {
      "title": "concise action title",
      "description": "details",
      "task_type": "one of: action|appointment|callback|follow_up|information",
      "priority": "critical|high|normal|low",
      "extraction_confidence": 0.0-1.0,
      "extraction_source": "exact quote from transcription that led to this task",
      "contact_name": "name or null",
      "contact_phone": "phone or null",
      "due_date_text": "natural-language due date or null"
    }
  ],
  "suggested_response": "a ready-to-use professional reply to the message",
  "response_tone": "professional|friendly|empathetic|formal",
  "quality_score": 0.0-1.0,
  "quality_issues": ["issue1 or empty list"]
}

Rules:
- All fields are required. Use null for optional sub-fields that are absent.
- Confidence scores must be honest — do NOT default everything to 1.0.
- If the transcription is very short or unclear, reflect that in quality_score and quality_issues.
- Extract ONLY tasks that are clearly implied by the message. Do not invent tasks.
"""


class GeminiAgent:
    """
    Agents 2-7 combined into one Gemini call:
    Intent, Priority, Entity Extraction, Task Extraction, Response Generation, Quality Review.
    """

    NAME = "GeminiAgent"
    VERSION = "1.0.0"

    def __init__(self):
        self._client = None

    def _get_client(self):
        if self._client is not None:
            return self._client
        if not settings.GEMINI_API_KEY:
            return None
        try:
            from google import genai
            self._client = genai.Client(api_key=settings.GEMINI_API_KEY)
        except Exception as e:
            logger.error(f"[{self.NAME}] Failed to init Gemini client: {e}")
        return self._client

    async def analyse(self, transcription_text: str, sender_hint: str = "") -> GeminiAnalysisResult:
        start = time.time()
        client = self._get_client()

        if client is None:
            logger.warning(f"[{self.NAME}] GEMINI_API_KEY not set — using demo analysis.")
            return self._demo_result(transcription_text, int((time.time() - start) * 1000))

        prompt = self._build_prompt(transcription_text, sender_hint)

        for attempt in range(1, settings.AGENT_MAX_RETRIES + 2):
            try:
                raw = await asyncio.get_event_loop().run_in_executor(
                    None, self._call_gemini, client, prompt
                )
                elapsed_ms = int((time.time() - start) * 1000)
                return self._parse_response(raw, elapsed_ms)
            except Exception as e:
                logger.warning(f"[{self.NAME}] Attempt {attempt} failed: {e}")
                if attempt <= settings.AGENT_MAX_RETRIES:
                    await asyncio.sleep(1.5 * attempt)
                else:
                    logger.error(f"[{self.NAME}] All retries exhausted.")
                    elapsed_ms = int((time.time() - start) * 1000)
                    return self._demo_result(transcription_text, elapsed_ms)

    async def generate_reply(
        self,
        transcription_text: str,
        summary: str = "",
        tone: str = "professional",
        language: str = "en",
    ) -> dict:
        """
        Generate a standalone contextual reply for a message.
        Returns {"reply_text", "tone", "confidence", "model", "is_demo"}.
        """
        start = time.time()
        client = self._get_client()
        if client is None:
            return {
                "reply_text": "Thank you for your message. We'll get back to you shortly.",
                "tone": tone,
                "confidence": 0.0,
                "model": "demo",
                "is_demo": True,
                "processing_time_ms": int((time.time() - start) * 1000),
            }

        prompt = (
            f"Write a {tone} reply in {language} to this voicemail message.\n\n"
            f"Summary: {summary or 'N/A'}\n\n"
            f"Transcript:\n\"\"\"\n{transcription_text}\n\"\"\"\n\n"
            "Return ONLY the reply text — no quotes, no preamble."
        )
        try:
            raw = await asyncio.get_event_loop().run_in_executor(
                None, self._call_gemini_simple, client, prompt
            )
            reply_text = raw.strip().strip('"')
            return {
                "reply_text": reply_text,
                "tone": tone,
                "confidence": 0.9,
                "model": settings.GEMINI_MODEL,
                "is_demo": False,
                "processing_time_ms": int((time.time() - start) * 1000),
            }
        except Exception as e:
            logger.error(f"[{self.NAME}] generate_reply failed: {e}")
            return {
                "reply_text": "",
                "tone": tone,
                "confidence": 0.0,
                "model": settings.GEMINI_MODEL,
                "is_demo": False,
                "error": str(e),
                "processing_time_ms": int((time.time() - start) * 1000),
            }

    def _call_gemini_simple(self, client, prompt: str) -> str:
        from google.genai import types
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(temperature=0.7, max_output_tokens=512),
        )
        return response.text

    # ── private ──────────────────────────────────────────────────────────────

    def _build_prompt(self, text: str, sender_hint: str) -> str:
        hint = f"\nCaller hint: {sender_hint}" if sender_hint else ""
        return f"{hint}\n\nTranscription:\n\"\"\"\n{text}\n\"\"\""

    def _call_gemini(self, client, prompt: str) -> str:
        from google.genai import types
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=_SYSTEM_PROMPT,
                temperature=0.2,
                max_output_tokens=2048,
            ),
        )
        return response.text

    def _parse_response(self, raw: str, elapsed_ms: int) -> GeminiAnalysisResult:
        # Strip any accidental markdown fences
        clean = re.sub(r"```(?:json)?|```", "", raw).strip()

        try:
            data = json.loads(clean)
        except json.JSONDecodeError as e:
            logger.error(f"[{self.NAME}] JSON parse error: {e}\nRaw: {raw[:300]}")
            # Return partial result so the pipeline doesn't crash
            return self._partial_result(raw, elapsed_ms)

        def _get(key, default):
            val = data.get(key, default)
            return val if val is not None else default

        result = GeminiAnalysisResult(
            summary              = _get("summary", ""),
            intent               = _get("intent", "unknown"),
            intent_confidence    = float(_get("intent_confidence", 0.0)),
            priority             = _get("priority", "normal"),
            priority_confidence  = float(_get("priority_confidence", 0.0)),
            priority_reasons     = _get("priority_reasons", []),
            urgency_score        = int(_get("urgency_score", 50)),
            sentiment            = _get("sentiment", "neutral"),
            sentiment_score      = float(_get("sentiment_score", 0.0)),
            emotion              = _get("emotion", "neutral"),
            named_entities       = _get("named_entities", []),
            key_phrases          = _get("key_phrases", []),
            topics               = _get("topics", []),
            mentioned_dates      = _get("mentioned_dates", []),
            tasks                = _get("tasks", []),
            suggested_response   = _get("suggested_response", ""),
            response_tone        = _get("response_tone", "professional"),
            quality_score        = float(_get("quality_score", 0.0)),
            quality_issues       = _get("quality_issues", []),
            processing_time_ms   = elapsed_ms,
            is_demo              = False,
            raw_json             = data,
        )
        logger.info(
            f"[{self.NAME}] intent={result.intent}({result.intent_confidence:.2f}) "
            f"priority={result.priority} tasks={len(result.tasks)} {elapsed_ms}ms"
        )
        return result

    def _partial_result(self, raw: str, elapsed_ms: int) -> GeminiAnalysisResult:
        return GeminiAnalysisResult(
            summary="Analysis could not be parsed from AI response.",
            intent="unknown", intent_confidence=0.0,
            priority="normal", priority_confidence=0.0,
            priority_reasons=["AI response was malformed"],
            urgency_score=50,
            sentiment="neutral", sentiment_score=0.0, emotion="neutral",
            named_entities=[], key_phrases=[], topics=[], mentioned_dates=[],
            tasks=[],
            suggested_response="",
            response_tone="professional",
            quality_score=0.0,
            quality_issues=["AI response could not be parsed"],
            processing_time_ms=elapsed_ms,
            is_demo=False,
            raw_json={"raw": raw[:500]},
        )

    def _demo_result(self, text: str, elapsed_ms: int) -> GeminiAnalysisResult:
        """Realistic demo data shown when no Gemini key is set."""
        return GeminiAnalysisResult(
            summary=(
                "John from Acme Corporation is following up on a proposal discussed last week. "
                "He requests the proposal be sent by Friday and wants to schedule a call "
                "to review pricing details. Contact available at extension 4421."
            ),
            intent="follow_up", intent_confidence=0.94,
            priority="high", priority_confidence=0.91,
            priority_reasons=[
                "Explicit deadline mentioned (Friday)",
                "Follow-up on existing business relationship",
                "Pricing discussion requested",
            ],
            urgency_score=72,
            sentiment="neutral", sentiment_score=0.1, emotion="calm",
            named_entities=[
                {"name": "John", "type": "PERSON"},
                {"name": "Acme Corporation", "type": "ORG"},
                {"name": "Friday", "type": "DATE"},
                {"name": "extension 4421", "type": "PHONE"},
            ],
            key_phrases=["proposal", "pricing details", "schedule a call", "Friday"],
            topics=["business proposal", "pricing", "meeting scheduling"],
            mentioned_dates=["Friday"],
            tasks=[
                {
                    "title": "Send proposal to John at Acme Corporation",
                    "description": "Prepare and send the proposal discussed last week",
                    "task_type": "action",
                    "priority": "high",
                    "extraction_confidence": 0.97,
                    "extraction_source": "Could you please send it over by Friday?",
                    "contact_name": "John",
                    "contact_phone": "ext. 4421",
                    "due_date_text": "Friday",
                },
                {
                    "title": "Schedule pricing discussion call with John",
                    "description": "Set up a call to go through the pricing details with Acme Corporation",
                    "task_type": "appointment",
                    "priority": "normal",
                    "extraction_confidence": 0.88,
                    "extraction_source": "we'd like to schedule a call to go through the pricing details",
                    "contact_name": "John",
                    "contact_phone": "ext. 4421",
                    "due_date_text": None,
                },
            ],
            suggested_response=(
                "Hi John, thank you for reaching out! I'll have the proposal ready and "
                "sent over to you by Friday. I'd also be happy to schedule a call to "
                "walk through the pricing details — feel free to reach me at extension 4421 "
                "or reply here with your availability. Looking forward to speaking with you!"
            ),
            response_tone="professional",
            quality_score=0.92,
            quality_issues=[],
            processing_time_ms=elapsed_ms,
            is_demo=True,
            raw_json={},
        )


# Module-level singleton
gemini_agent = GeminiAgent()
