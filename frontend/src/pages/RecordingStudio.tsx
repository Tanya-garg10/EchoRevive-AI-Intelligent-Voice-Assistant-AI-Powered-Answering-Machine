import React, { useState, useRef, useEffect } from 'react'
import { 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  StopCircle, 
  Upload, 
  Trash2, 
  Download,
  Volume2,
  Clock,
  Settings,
  Sparkles,
  Brain,
  Zap,
  CheckCircle,
  AlertTriangle
} from 'lucide-react'
import AudioRecorder from '../components/recording/AudioRecorder'
import WaveformVisualizer from '../components/recording/WaveformVisualizer'
import AudioPlayer from '../components/recording/AudioPlayer'
import RecordingControls from '../components/recording/RecordingControls'
import FileUploader from '../components/recording/FileUploader'
import RecordingStats from '../components/recording/RecordingStats'

const RecordingStudio: React.FC = () => {
  const [recordingState, setRecordingState] = useState<'idle' | 'recording' | 'paused'>('idle')
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [audioLevels, setAudioLevels] = useState<number[]>([])
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [recordingStats, setRecordingStats] = useState({
    totalRecordings: 12,
    totalDuration: 1845,
    averageLength: 153.75,
    lastRecording: '2 hours ago'
  })

  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Start recording
  const handleStartRecording = () => {
    setRecordingState('recording')
    setAudioBlob(null)
    setAudioUrl(null)
    setAudioLevels([])
    setRecordingDuration(0)
    
    // Start timer
    timerRef.current = setInterval(() => {
      setRecordingDuration(prev => prev + 1)
      // Simulate audio levels
      setAudioLevels(prev => [...prev, Math.random() * 100])
    }, 1000)
  }

  // Pause recording
  const handlePauseRecording = () => {
    setRecordingState('paused')
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  // Stop recording
  const handleStopRecording = () => {
    setRecordingState('idle')
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    
    // Create mock audio blob
    const mockBlob = new Blob(['mock audio data'], { type: 'audio/webm' })
    setAudioBlob(mockBlob)
    setAudioUrl(URL.createObjectURL(mockBlob))
    
    // Update stats
    setRecordingStats(prev => ({
      ...prev,
      totalRecordings: prev.totalRecordings + 1,
      totalDuration: prev.totalDuration + recordingDuration,
      averageLength: (prev.totalDuration + recordingDuration) / (prev.totalRecordings + 1),
      lastRecording: 'Just now'
    }))
  }

  // Handle file upload
  const handleFileUpload = (files: File[]) => {
    setUploadedFiles(prev => [...prev, ...files])
    // Create URL for first uploaded file
    if (files.length > 0 && !audioUrl) {
      const url = URL.createObjectURL(files[0])
      setAudioUrl(url)
    }
  }

  // Handle delete recording
  const handleDeleteRecording = () => {
    setAudioBlob(null)
    setAudioUrl(null)
    setAudioLevels([])
    setRecordingDuration(0)
  }

  // Format duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl)
      }
    }
  }, [audioUrl])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-gradient-primary">
            Voice Recording Studio
          </h1>
          <p className="text-soft-cream/70">
            Record, upload, and process voice messages with AI-powered intelligence
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <button className="btn-secondary flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Main recording area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Recording controls and visualization */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recording card */}
          <div className="card-glass">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold mb-1 text-gradient-primary">
                    Live Recording
                  </h2>
                  <p className="text-sm text-soft-cream/60">
                    Record using your microphone or upload existing audio files
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    recordingState === 'recording' ? 'bg-error-red animate-pulse' :
                    recordingState === 'paused' ? 'bg-warning-amber' :
                    'bg-success-green'
                  }`} />
                  <span className="text-sm text-soft-cream/60">
                    {recordingState === 'recording' ? 'Recording' :
                     recordingState === 'paused' ? 'Paused' :
                     'Ready'}
                  </span>
                </div>
              </div>

              {/* Recording timer */}
              <div className="flex items-center justify-center mb-8">
                <div className="text-center">
                  <div className="text-5xl font-bold text-gradient-primary mb-2">
                    {formatDuration(recordingDuration)}
                  </div>
                  <div className="text-sm text-soft-cream/60">
                    Recording duration
                  </div>
                </div>
              </div>

              {/* Waveform visualization */}
              <div className="mb-8">
                <WaveformVisualizer
                  audioLevels={audioLevels}
                  isRecording={recordingState === 'recording'}
                  duration={recordingDuration}
                />
              </div>

              {/* Recording controls */}
              <div className="mb-8">
                <RecordingControls
                  recordingState={recordingState}
                  onStart={handleStartRecording}
                  onPause={handlePauseRecording}
                  onStop={handleStopRecording}
                  onDelete={handleDeleteRecording}
                  hasRecording={!!audioBlob}
                />
              </div>

              {/* Audio level indicator */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Volume2 className="w-4 h-4 text-subtle-cyan" />
                    <span className="text-sm text-soft-cream/60">Audio Level</span>
                  </div>
                  <span className="text-sm font-medium">
                    {recordingState === 'recording' ? 'Optimal' : 'Idle'}
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${
                      recordingState === 'recording' 
                        ? 'bg-gradient-to-r from-halloween-orange to-error-red animate-pulse' 
                        : 'bg-soft-cream/20'
                    }`}
                    style={{ 
                      width: recordingState === 'recording' 
                        ? `${70 + Math.sin(Date.now() / 200) * 30}%` 
                        : '0%' 
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* File uploader */}
          <div className="card-glass">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold mb-1 text-gradient-primary">
                    Upload Audio Files
                  </h2>
                  <p className="text-sm text-soft-cream/60">
                    Supported formats: MP3, WAV, M4A, OGG, FLAC (max 50MB)
                  </p>
                </div>
                <Upload className="w-5 h-5 text-subtle-cyan" />
              </div>
              
              <FileUploader
                onUpload={handleFileUpload}
                uploadedFiles={uploadedFiles}
                maxSizeMB={50}
                allowedFormats={['.mp3', '.wav', '.m4a', '.ogg', '.flac']}
              />
            </div>
          </div>
        </div>

        {/* Right: Audio player and AI processing */}
        <div className="space-y-6">
          {/* Audio player */}
          {audioUrl && (
            <div className="card-glass">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold mb-1 text-gradient-primary">
                      Current Recording
                    </h2>
                    <p className="text-sm text-soft-cream/60">
                      {formatDuration(recordingDuration)} • {audioBlob ? 'Recorded' : 'Uploaded'}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-gradient-accent flex items-center justify-center">
                    <Mic className="w-5 h-5 text-white" />
                  </div>
                </div>

                <AudioPlayer
                  audioUrl={audioUrl}
                  duration={recordingDuration}
                  title={audioBlob ? 'New Recording' : uploadedFiles[0]?.name || 'Audio File'}
                />
              </div>
            </div>
          )}

          {/* Recording stats */}
          <RecordingStats stats={recordingStats} />

          {/* AI Processing Panel */}
          <div className="card-glass">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold mb-1 text-gradient-primary">
                    AI Processing
                  </h2>
                  <p className="text-sm text-soft-cream/60">
                    Ready to analyze your recording
                  </p>
                </div>
                <Sparkles className="w-5 h-5 text-subtle-cyan" />
              </div>

              <div className="space-y-4">
                {/* Processing steps */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-primary flex items-center justify-center">
                        <span className="text-xs font-bold">1</span>
                      </div>
                      <span className="text-sm">Transcription</span>
                    </div>
                    <CheckCircle className="w-4 h-4 text-success-green" />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-primary flex items-center justify-center">
                        <span className="text-xs font-bold">2</span>
                      </div>
                      <span className="text-sm">Intent Detection</span>
                    </div>
                    <CheckCircle className="w-4 h-4 text-success-green" />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-primary flex items-center justify-center">
                        <span className="text-xs font-bold">3</span>
                      </div>
                      <span className="text-sm">Priority Classification</span>
                    </div>
                    <div className="w-4 h-4 rounded-full bg-warning-amber animate-pulse" />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-primary flex items-center justify-center">
                        <span className="text-xs font-bold">4</span>
                      </div>
                      <span className="text-sm">Action Extraction</span>
                    </div>
                    <div className="w-4 h-4 rounded-full bg-white/20" />
                  </div>
                </div>

                {/* Process button */}
                <button
                  disabled={!audioUrl}
                  className={`
                    w-full py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2
                    ${audioUrl 
                      ? 'bg-gradient-primary text-white hover:scale-[1.02]' 
                      : 'bg-white/5 text-soft-cream/40 cursor-not-allowed'
                    }
                  `}
                >
                  <Brain className="w-5 h-5" />
                  <span>Process with AI Agents</span>
                  <Zap className="w-5 h-5" />
                </button>

                {/* Processing info */}
                <div className="p-3 rounded-lg bg-gradient-to-r from-electric-violet/10 to-subtle-cyan/10">
                  <div className="flex items-center space-x-2 mb-1">
                    <AlertTriangle className="w-4 h-4 text-warning-amber" />
                    <span className="text-sm font-medium">Processing Note</span>
                  </div>
                  <p className="text-xs text-soft-cream/60">
                    AI analysis typically takes 10-30 seconds depending on audio length and complexity.
                    All 6 AI agents will work together to extract maximum intelligence.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent recordings */}
      {uploadedFiles.length > 0 && (
        <div className="card-glass">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold mb-1 text-gradient-primary">
                  Recent Recordings & Uploads
                </h2>
                <p className="text-sm text-soft-cream/60">
                  {uploadedFiles.length} file(s) ready for processing
                </p>
              </div>
              <button className="text-sm text-subtle-cyan hover:text-electric-violet transition-colors">
                View all →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {uploadedFiles.slice(0, 3).map((file, index) => (
                <div key={index} className="p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-all duration-200">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
                        <Mic className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <div className="text-sm font-medium truncate max-w-[180px]">
                          {file.name}
                        </div>
                        <div className="text-xs text-soft-cream/60">
                          {(file.size / (1024 * 1024)).toFixed(2)} MB
                        </div>
                      </div>
                    </div>
                    <button className="text-soft-cream/40 hover:text-error-red transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <button className="text-xs text-subtle-cyan hover:text-electric-violet transition-colors">
                      Process
                    </button>
                    <button className="text-xs text-soft-cream/60 hover:text-white transition-colors flex items-center space-x-1">
                      <Play className="w-3 h-3" />
                      <span>Play</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RecordingStudio