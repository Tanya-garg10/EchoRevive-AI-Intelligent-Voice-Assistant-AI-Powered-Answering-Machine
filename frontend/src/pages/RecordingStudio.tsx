import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Pause, Upload, Trash2, Zap } from 'lucide-react';
import api, { PipelineExecution, VoiceMessage } from '../services/api';

type RecordingState = 'idle' | 'recording' | 'paused' | 'done';

const RecordingStudio: React.FC = () => {
  const [state, setState] = useState<RecordingState>('idle');
  const [seconds, setSeconds] = useState(0);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [bars, setBars] = useState<number[]>(Array(40).fill(2));
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [result, setResult] = useState<{ message: VoiceMessage; executions: PipelineExecution[] } | null>(null);
  const [processError, setProcessError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const waveRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = e => chunksRef.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        setAudioBlob(blob);
        setAudioURL(URL.createObjectURL(blob));
        setState('done');
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setState('recording');
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
      waveRef.current = setInterval(() => setBars(Array(40).fill(0).map(() => Math.random() * 36 + 4)), 80);
    } catch {
      alert('Microphone permission required. Please allow access and try again.');
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.pause();
      setState('paused');
      if (timerRef.current) clearInterval(timerRef.current);
      if (waveRef.current) clearInterval(waveRef.current);
      setBars(Array(40).fill(2));
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current?.state === 'paused') {
      mediaRecorderRef.current.resume();
      setState('recording');
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
      waveRef.current = setInterval(() => setBars(Array(40).fill(0).map(() => Math.random() * 36 + 4)), 80);
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current?.stream.getTracks().forEach(t => t.stop());
    if (timerRef.current) clearInterval(timerRef.current);
    if (waveRef.current) clearInterval(waveRef.current);
    setBars(Array(40).fill(2));
  };

  const reset = () => {
    setState('idle'); setSeconds(0); setAudioURL(null);
    setFileName(null); setProcessed(false); setPlaying(false);
    setAudioBlob(null); setResult(null); setProcessError(null);
    setBars(Array(40).fill(2));
  };

  const handleFile = (file: File) => {
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|ogg|flac|webm|mp4)$/i.test(file.name)) { alert('Please upload an audio file.'); return; }
    if (file.size > 50 * 1024 * 1024) { alert('File must be under 50MB.'); return; }
    setAudioBlob(file);
    setAudioURL(URL.createObjectURL(file));
    setFileName(file.name);
    setState('done');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const processAudio = async () => {
    if (!audioBlob) return;
    setProcessing(true);
    setProcessError(null);
    try {
      const res = await api.uploadMessage(audioBlob, {
        filename: fileName || `recording-${Date.now()}.webm`,
        duration_seconds: seconds,
      });
      setResult({ message: res.message, executions: res.pipeline.executions });
      setProcessed(true);
    } catch (e: any) {
      setProcessError(e?.message || 'Processing failed — is the backend running?');
    } finally {
      setProcessing(false);
    }
  };

  const fmt = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (waveRef.current) clearInterval(waveRef.current);
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Recording Studio</h1>
        <p style={{ color: 'var(--color-cool-gray)' }}>Record a new voice message or upload an audio file for AI analysis</p>
      </div>

      {/* Main studio */}
      <div className="card text-center">
        {/* Timer */}
        <div className="text-6xl font-bold font-mono mb-2 tabular-nums"
          style={{ color: state === 'recording' ? 'var(--color-electric-orange)' : 'var(--color-warm-ivory)' }}>
          {fmt(seconds)}
        </div>

        {/* Status */}
        <div className="flex items-center justify-center gap-2 mb-8 h-6">
          {state === 'recording' && (
            <>
              <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--color-error)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--color-error)' }}>RECORDING</span>
            </>
          )}
          {state === 'paused' && <span className="text-sm font-medium" style={{ color: 'var(--color-warning)' }}>PAUSED</span>}
          {state === 'idle' && <span className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>Ready to record</span>}
          {state === 'done' && <span className="text-sm font-medium" style={{ color: 'var(--color-success)' }}>Recording complete</span>}
        </div>

        {/* Waveform */}
        <div className="h-16 flex items-end justify-center gap-0.5 mb-8 mx-auto max-w-sm">
          {bars.map((h, i) => (
            <div key={i} className="rounded-full flex-1 transition-all"
              style={{
                height: `${h}px`,
                background: state === 'recording'
                  ? `linear-gradient(to top, var(--color-electric-orange), var(--color-neon-violet))`
                  : state === 'done' ? '#3D2060' : '#1a0f2e',
                transition: state === 'recording' ? 'height 0.08s ease' : 'height 0.5s ease',
                maxWidth: '8px',
              }} />
          ))}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          {state === 'idle' && (
            <button onClick={startRecording}
              className="w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95"
              style={{ background: 'var(--gradient-accent)', boxShadow: '0 0 30px rgba(255,138,50,0.4)' }}>
              <Mic className="w-8 h-8" style={{ color: 'var(--color-midnight-plum)' }} />
            </button>
          )}
          {(state === 'recording' || state === 'paused') && (
            <>
              <button onClick={state === 'recording' ? pauseRecording : resumeRecording}
                className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105"
                style={{ background: 'var(--glass-bg)', border: '2px solid var(--color-neon-violet)', color: 'var(--color-neon-violet)' }}>
                {state === 'recording' ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>
              <button onClick={stopRecording}
                className="w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
                style={{ background: 'var(--color-error)', boxShadow: '0 0 20px rgba(239,68,68,0.3)' }}>
                <Square className="w-7 h-7" style={{ color: 'white' }} />
              </button>
            </>
          )}
          {state === 'done' && (
            <button onClick={reset}
              className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105"
              style={{ background: 'var(--glass-bg)', border: '2px solid var(--glass-border)', color: 'var(--color-cool-gray)' }}>
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Upload zone */}
      {state === 'idle' && (
        <div
          onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className="card border-2 border-dashed text-center transition-all duration-200 cursor-pointer"
          style={{ borderColor: isDragging ? 'var(--color-electric-orange)' : 'var(--glass-border)', background: isDragging ? 'rgba(255,138,50,0.05)' : 'var(--glass-dark-bg)' }}
          onClick={() => document.getElementById('fileInput')?.click()}
        >
          <Upload className="w-10 h-10 mx-auto mb-3" style={{ color: isDragging ? 'var(--color-electric-orange)' : 'var(--color-cool-gray)' }} />
          <p className="text-lg font-semibold mb-1" style={{ color: 'var(--color-warm-ivory)' }}>
            {isDragging ? 'Drop it here!' : 'Upload Audio File'}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>Drag & drop or click · MP3, WAV, M4A, OGG up to 50MB</p>
          <input id="fileInput" type="file" accept="audio/*" className="hidden" onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
        </div>
      )}

      {/* Playback & process */}
      {state === 'done' && audioURL && (
        <div className="card space-y-4">
          <h3 className="text-lg font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>
            {fileName || 'Your Recording'}
          </h3>
          <audio controls src={audioURL} className="w-full" style={{ accentColor: 'var(--color-electric-orange)' }} />

          {!processed && !processing && (
            <button onClick={processAudio}
              className="w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all duration-200 hover:-translate-y-1"
              style={{ background: 'var(--gradient-accent)', color: 'var(--color-midnight-plum)', boxShadow: 'var(--shadow-glow-orange)' }}>
              <Zap className="w-6 h-6" /> Process with AI
            </button>
          )}

          {processing && (
            <div className="flex flex-col items-center gap-4 py-6">
              <div className="flex gap-2">
                {['Uploading…', 'Transcribing (Whisper)…', 'Gemini Analysis…', 'Extracting Tasks…'].map((step, i) => (
                  <div key={i} className="px-3 py-1.5 rounded-full text-xs font-medium animate-pulse"
                    style={{ background: 'rgba(168,85,247,0.2)', color: '#C084FC', animationDelay: `${i * 0.3}s` }}>
                    {step}
                  </div>
                ))}
              </div>
              <p style={{ color: 'var(--color-cool-gray)' }}>AI agents are processing your message…</p>
            </div>
          )}

          {processError && (
            <div className="p-4 rounded-xl" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
              <p className="font-semibold mb-1" style={{ color: '#FCA5A5' }}>Processing failed</p>
              <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>{processError}</p>
            </div>
          )}

          {processed && result && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
                <p className="font-semibold mb-1" style={{ color: '#6EE7B7' }}>✅ Processing Complete!</p>
                <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>
                  {result.message.analysis?.primary_intent ?? 'unknown'} · priority {result.message.priority} · {result.message.task_count} task(s)
                </p>
              </div>

              {/* Agent execution log */}
              <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-warm-ivory)' }}>Agent Execution Log</p>
                <div className="space-y-1.5">
                  {result.executions.map((e, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs font-mono">
                      <span style={{ color: e.status === 'completed' ? '#6EE7B7' : e.status === 'failed' ? '#FCA5A5' : 'var(--color-cool-gray)' }}>
                        {e.status === 'completed' ? '✓' : e.status === 'failed' ? '✗' : '–'}
                      </span>
                      <span style={{ color: 'var(--color-warm-ivory)' }}>{e.agent}</span>
                      <span style={{ color: 'var(--color-cool-gray)' }}>{e.output_summary}</span>
                      <span style={{ color: 'var(--color-cool-gray)' }}>{e.duration_ms}ms</span>
                    </div>
                  ))}
                </div>
              </div>

              {result.message.transcription && (
                <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                  <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-warm-ivory)' }}>Transcription</p>
                  <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>&ldquo;{result.message.transcription.text}&rdquo;</p>
                </div>
              )}

              {result.message.analysis?.suggested_response && (
                <div className="p-4 rounded-xl" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                  <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-warm-ivory)' }}>Suggested Reply</p>
                  <p className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>{result.message.analysis.suggested_response}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RecordingStudio;
