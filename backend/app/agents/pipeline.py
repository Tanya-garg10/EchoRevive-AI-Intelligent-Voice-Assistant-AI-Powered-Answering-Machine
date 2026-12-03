"""
AI Orchestration Pipeline
Runs all agents in sequence, writes results to the database,
and returns a fully-enriched PipelineResult.

Flow:
  Audio file
    → TranscriptionAgent  (Groq Whisper)
    → GeminiAgent         (Intent + Priority + Entities + Tasks + Response + Quality)
    → DB persistence
    → PipelineResult
"""
import logging
import time
import uuid
from dataclasses import dataclass, field
from datetime import datetime
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.transcription_agent import transcription_agent, TranscriptionResult
from app.agents.gemini_agent import gemini_agent, GeminiAnalysisResult
from app.db.models.message import Message
from app.db.models.transcription import Transcription
from app.db.models.message_analysis import MessageAnalysis
from app.db.models.task import Task

logger = logging.getLogger(__name__)


@dataclass
class AgentExecution:
    agent: str
    status: str           # running | completed | failed | skipped
    duration_ms: int = 0
    error: Optional[str] = None
    output_summary: str = ""


@dataclass
class PipelineResult:
    success: bool
    message_id: str
    transcription: Optional[TranscriptionResult] = None
    analysis: Optional[GeminiAnalysisResult] = None
    tasks_created: int = 0
    total_duration_ms: int = 0
    executions: list = field(default_factory=list)
    error: Optional[str] = None


class AIPipeline:
    """
    Orchestrates all AI agents for a single message.
    Errors in one agent are logged but don't stop the pipeline —
    subsequent agents receive what's available.
    """

    async def process(
        self,
        db: AsyncSession,
        message: Message,
        audio_path: str,
    ) -> PipelineResult:
        pipeline_start = time.time()
        executions: list[AgentExecution] = []
        result = PipelineResult(success=False, message_id=message.id)

        # ── Mark message as processing ────────────────────────────────────
        message.processing_status     = "processing"
        message.processing_started_at = datetime.utcnow()
        await db.commit()

        # ── Agent 1: Transcription ────────────────────────────────────────
        t_start = time.time()
        exec1 = AgentExecution(agent="TranscriptionAgent", status="running")
        transcription_result: Optional[TranscriptionResult] = None
        try:
            transcription_result = await transcription_agent.transcribe(audio_path)
            exec1.status         = "completed"
            exec1.duration_ms    = int((time.time() - t_start) * 1000)
            exec1.output_summary = (
                f"lang={transcription_result.language} "
                f"confidence={transcription_result.confidence:.2f} "
                f"chars={len(transcription_result.text)} "
                f"{'[DEMO]' if transcription_result.is_demo else ''}"
            )
            result.transcription = transcription_result
        except Exception as e:
            exec1.status      = "failed"
            exec1.error       = str(e)
            exec1.duration_ms = int((time.time() - t_start) * 1000)
            logger.error(f"[Pipeline] TranscriptionAgent failed: {e}")
        executions.append(exec1)

        # ── Save Transcription to DB ──────────────────────────────────────
        db_transcription: Optional[Transcription] = None
        if transcription_result and transcription_result.text:
            try:
                db_transcription = Transcription(
                    id=str(uuid.uuid4()),
                    message_id=message.id,
                    text=transcription_result.text,
                    language=transcription_result.language,
                    overall_confidence=transcription_result.confidence,
                    segment_timestamps=transcription_result.segments or [],
                    engine="groq_whisper",
                    model_version=transcription_result.model_version,
                    processing_time=transcription_result.processing_time_ms,
                )
                db.add(db_transcription)
                await db.flush()   # get the id without committing yet
            except Exception as e:
                logger.error(f"[Pipeline] DB save transcription failed: {e}")

        # ── Agent 2-7: Gemini Intelligence ────────────────────────────────
        analysis_result: Optional[GeminiAnalysisResult] = None
        if transcription_result and transcription_result.text and not transcription_result.text.startswith("[Transcription failed"):
            t_start = time.time()
            exec2 = AgentExecution(agent="GeminiAgent", status="running")
            try:
                analysis_result = await gemini_agent.analyse(
                    transcription_text=transcription_result.text,
                    sender_hint=message.sender_name or "",
                )
                exec2.status      = "completed"
                exec2.duration_ms = int((time.time() - t_start) * 1000)
                exec2.output_summary = (
                    f"intent={analysis_result.intent}({analysis_result.intent_confidence:.2f}) "
                    f"priority={analysis_result.priority} "
                    f"tasks={len(analysis_result.tasks)} "
                    f"quality={analysis_result.quality_score:.2f} "
                    f"{'[DEMO]' if analysis_result.is_demo else ''}"
                )
                result.analysis = analysis_result
            except Exception as e:
                exec2.status      = "failed"
                exec2.error       = str(e)
                exec2.duration_ms = int((time.time() - t_start) * 1000)
                logger.error(f"[Pipeline] GeminiAgent failed: {e}")
            executions.append(exec2)
        else:
            executions.append(AgentExecution(agent="GeminiAgent", status="skipped",
                                              output_summary="No valid transcription to analyse"))

        # ── Save MessageAnalysis to DB ────────────────────────────────────
        db_analysis: Optional[MessageAnalysis] = None
        if analysis_result and db_transcription:
            try:
                db_analysis = MessageAnalysis(
                    id=str(uuid.uuid4()),
                    message_id=message.id,
                    transcription_id=db_transcription.id,
                    # Intent
                    primary_intent    = analysis_result.intent,
                    intent_confidence = analysis_result.intent_confidence,
                    intent_categories = analysis_result.topics,
                    # Priority
                    priority             = analysis_result.priority,
                    priority_confidence  = analysis_result.priority_confidence,
                    priority_reasons     = analysis_result.priority_reasons,
                    urgency_score        = analysis_result.urgency_score,
                    # Sentiment
                    sentiment          = analysis_result.sentiment,
                    sentiment_score    = analysis_result.sentiment_score,
                    emotion            = analysis_result.emotion,
                    # Entities
                    named_entities = analysis_result.named_entities,
                    key_phrases    = analysis_result.key_phrases,
                    topics         = analysis_result.topics,
                    # Dates
                    mentioned_dates = analysis_result.mentioned_dates,
                    # Summary & response
                    summary            = analysis_result.summary,
                    suggested_response = analysis_result.suggested_response,
                    response_tone      = analysis_result.response_tone,
                    # Quality
                    quality_score  = analysis_result.quality_score,
                    quality_issues = analysis_result.quality_issues,
                    # Pipeline trace
                    processing_chain = [e.__dict__ for e in executions],
                )
                db.add(db_analysis)
                await db.flush()
            except Exception as e:
                logger.error(f"[Pipeline] DB save analysis failed: {e}")

        # ── Save Tasks to DB ──────────────────────────────────────────────
        tasks_created = 0
        if analysis_result and db_analysis:
            for task_data in analysis_result.tasks:
                try:
                    db_task = Task(
                        id=str(uuid.uuid4()),
                        message_id  = message.id,
                        user_id     = message.user_id,
                        analysis_id = db_analysis.id,
                        title       = task_data.get("title", "Untitled Task"),
                        description = task_data.get("description", ""),
                        task_type   = task_data.get("task_type", "action"),
                        priority    = task_data.get("priority", "normal"),
                        status      = "todo",
                        contact_name  = task_data.get("contact_name"),
                        contact_phone = task_data.get("contact_phone"),
                        extraction_confidence = task_data.get("extraction_confidence", 0.0),
                        extraction_source     = task_data.get("extraction_source", ""),
                    )
                    db.add(db_task)
                    tasks_created += 1
                except Exception as e:
                    logger.error(f"[Pipeline] DB save task failed: {e}")

        result.tasks_created = tasks_created

        # ── Update Message with final status ──────────────────────────────
        try:
            message.processing_status       = "completed"
            message.processing_completed_at = datetime.utcnow()
            message.summary                 = analysis_result.summary if analysis_result else None
            message.priority                = analysis_result.priority if analysis_result else "normal"
            message.ai_intent               = analysis_result.intent if analysis_result else None
            message.ai_confidence           = analysis_result.intent_confidence if analysis_result else None
            message.ai_sentiment            = analysis_result.sentiment if analysis_result else None
            message.has_tasks               = tasks_created > 0
            message.requires_followup       = (analysis_result.urgency_score or 0) >= 60 if analysis_result else False
            await db.commit()
            result.success = True
        except Exception as e:
            logger.error(f"[Pipeline] Final message update failed: {e}")
            await db.rollback()
            message.processing_status = "failed"
            message.processing_error  = str(e)
            await db.commit()
            result.error = str(e)

        result.total_duration_ms = int((time.time() - pipeline_start) * 1000)
        result.executions        = executions

        logger.info(
            f"[Pipeline] message={message.id} "
            f"success={result.success} "
            f"tasks={tasks_created} "
            f"total={result.total_duration_ms}ms"
        )
        return result


# Module-level singleton
ai_pipeline = AIPipeline()
