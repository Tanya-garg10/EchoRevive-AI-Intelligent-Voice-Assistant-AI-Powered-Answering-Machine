"""Unit tests for the AI agents — all external API calls are mocked."""
import json
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.agents.transcription_agent import TranscriptionAgent, TranscriptionResult
from app.agents.gemini_agent import GeminiAgent, GeminiAnalysisResult
from app.core.config import settings


# ── Helpers ─────────────────────────────────────────────────────────

def _fake_groq_response(text="Hello there", language="en", segments=None):
    segs = segments or [
        SimpleNamespace(id=0, start=0.0, end=1.0, text=" Hello", avg_logprob=-0.1),
        SimpleNamespace(id=1, start=1.0, end=2.0, text=" there", avg_logprob=-0.2),
    ]
    return SimpleNamespace(text=text, language=language, segments=segs)


def _valid_gemini_json() -> str:
    return json.dumps({
        "summary": "Caller wants a callback about pricing.",
        "intent": "callback",
        "intent_confidence": 0.9,
        "priority": "high",
        "priority_confidence": 0.8,
        "priority_reasons": ["explicit callback request"],
        "urgency_score": 70,
        "sentiment": "neutral",
        "sentiment_score": 0.0,
        "emotion": "calm",
        "named_entities": [{"name": "John", "type": "PERSON"}],
        "key_phrases": ["callback", "pricing"],
        "topics": ["pricing"],
        "mentioned_dates": [],
        "tasks": [{
            "title": "Call back John",
            "description": "Return the call",
            "task_type": "callback",
            "priority": "high",
            "extraction_confidence": 0.95,
            "extraction_source": "call me back",
            "contact_name": "John",
            "contact_phone": None,
            "due_date_text": None,
        }],
        "suggested_response": "Hi John, I'll call you back today.",
        "response_tone": "professional",
        "quality_score": 0.9,
        "quality_issues": [],
    })


# ── TranscriptionAgent ──────────────────────────────────────────────

class TestTranscriptionAgent:
    def test_parse_groq_response(self):
        agent = TranscriptionAgent()
        result = agent._parse_groq_response(_fake_groq_response(), elapsed_ms=120)
        assert isinstance(result, TranscriptionResult)
        assert result.text == "Hello there"
        assert result.language == "en"
        assert result.is_demo is False
        assert 0.0 < result.confidence <= 1.0
        assert len(result.segments) == 2
        assert result.segments[0]["text"] == "Hello"

    def test_parse_empty_segments(self):
        agent = TranscriptionAgent()
        resp = SimpleNamespace(text="hi", language="en", segments=None)
        result = agent._parse_groq_response(resp, elapsed_ms=10)
        assert result.segments == []
        assert result.confidence == pytest.approx(0.90)

    @pytest.mark.asyncio
    async def test_demo_fallback_without_key(self, monkeypatch):
        monkeypatch.setattr(settings, "GROQ_API_KEY", None)
        agent = TranscriptionAgent()
        agent._client = None
        result = await agent.transcribe("fake.wav")
        assert result.is_demo is True
        assert "John" in result.text

    @pytest.mark.asyncio
    async def test_groq_error_returns_error_result(self, monkeypatch):
        monkeypatch.setattr(settings, "GROQ_API_KEY", "fake-key")
        agent = TranscriptionAgent()
        agent._client = object()  # force non-None client

        def boom(client, path):
            raise RuntimeError("API down")

        monkeypatch.setattr(agent, "_call_groq", boom)
        result = await agent.transcribe("fake.wav")
        assert result.is_demo is False
        assert result.confidence == 0.0
        assert "Transcription failed" in result.text


# ── GeminiAgent ─────────────────────────────────────────────────────

class TestGeminiAgent:
    def test_parse_valid_json(self):
        agent = GeminiAgent()
        result = agent._parse_response(_valid_gemini_json(), elapsed_ms=50)
        assert isinstance(result, GeminiAnalysisResult)
        assert result.intent == "callback"
        assert result.priority == "high"
        assert result.urgency_score == 70
        assert len(result.tasks) == 1
        assert result.tasks[0]["title"] == "Call back John"
        assert result.is_demo is False
        assert result.raw_json["intent"] == "callback"

    def test_parse_markdown_fences(self):
        agent = GeminiAgent()
        raw = "```json\n" + _valid_gemini_json() + "\n```"
        result = agent._parse_response(raw, elapsed_ms=50)
        assert result.intent == "callback"

    def test_parse_malformed_json(self):
        agent = GeminiAgent()
        result = agent._parse_response("not json at all", elapsed_ms=50)
        assert result.intent == "unknown"
        assert result.quality_score == 0.0
        assert "could not be parsed" in result.quality_issues[0]

    @pytest.mark.asyncio
    async def test_demo_fallback_without_key(self, monkeypatch):
        monkeypatch.setattr(settings, "GEMINI_API_KEY", None)
        agent = GeminiAgent()
        agent._client = None
        result = await agent.analyse("hello")
        assert result.is_demo is True
        assert result.intent == "follow_up"
        assert len(result.tasks) == 2

    @pytest.mark.asyncio
    async def test_generate_reply_demo_without_key(self, monkeypatch):
        monkeypatch.setattr(settings, "GEMINI_API_KEY", None)
        agent = GeminiAgent()
        agent._client = None
        result = await agent.generate_reply("test transcript")
        assert result["is_demo"] is True
        assert result["reply_text"]


# ── Config sanity ───────────────────────────────────────────────────

def test_settings_defaults():
    from app.core.config import settings
    assert settings.GROQ_STT_MODEL
    assert settings.GEMINI_MODEL
    assert settings.AGENT_MAX_RETRIES >= 0
