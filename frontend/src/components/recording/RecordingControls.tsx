import React from 'react'
import { 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  StopCircle, 
  Trash2, 
  Download,
  RotateCcw,
  Settings
} from 'lucide-react'

interface RecordingControlsProps {
  recordingState: 'idle' | 'recording' | 'paused'
  onStart: () => void
  onPause: () => void
  onStop: () => void
  onDelete: () => void
  hasRecording: boolean
}

const RecordingControls: React.FC<RecordingControlsProps> = ({
  recordingState,
  onStart,
  onPause,
  onStop,
  onDelete,
  hasRecording,
}) => {
  return (
    <div className="space-y-6">
      {/* Main recording controls */}
      <div className="flex items-center justify-center space-x-6">
        {/* Start/Resume recording button */}
        <button
          onClick={onStart}
          disabled={recordingState === 'recording'}
          className={`
            relative group flex flex-col items-center justify-center
            ${recordingState === 'recording' 
              ? 'cursor-not-allowed' 
              : 'hover:scale-105 transition-transform'
            }
          `}
        >
          <div className={`
            w-24 h-24 rounded-full flex items-center justify-center mb-3
            ${recordingState === 'idle' 
              ? 'bg-gradient-accent shadow-lg shadow-halloween-orange/30' 
              : recordingState === 'paused'
              ? 'bg-gradient-to-br from-warning-amber to-halloween-orange'
              : 'bg-gradient-accent opacity-50'
            }
          `}>
            {recordingState === 'recording' ? (
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-white animate-pulse" />
                <div className="absolute inset-0 animate-ping rounded-full bg-white/30" />
              </div>
            ) : recordingState === 'paused' ? (
              <Play className="w-12 h-12 text-white" />
            ) : (
              <Mic className="w-12 h-12 text-white" />
            )}
          </div>
          
          <span className="text-lg font-semibold">
            {recordingState === 'idle' ? 'Start Recording' :
             recordingState === 'paused' ? 'Resume' :
             'Recording...'}
          </span>
          
          {recordingState === 'idle' && (
            <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-subtle-cyan flex items-center justify-center animate-bounce">
              <div className="w-3 h-3 rounded-full bg-white" />
            </div>
          )}
        </button>

        {/* Pause button */}
        {recordingState === 'recording' && (
          <button
            onClick={onPause}
            className="flex flex-col items-center justify-center hover:scale-105 transition-transform"
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-warning-amber to-halloween-orange flex items-center justify-center mb-2">
              <Pause className="w-10 h-10 text-white" />
            </div>
            <span className="text-sm font-medium">Pause</span>
          </button>
        )}

        {/* Stop button */}
        {(recordingState === 'recording' || recordingState === 'paused') && (
          <button
            onClick={onStop}
            className="flex flex-col items-center justify-center hover:scale-105 transition-transform"
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-error-red to-halloween-orange flex items-center justify-center mb-2">
              <StopCircle className="w-10 h-10 text-white" />
            </div>
            <span className="text-sm font-medium">Stop</span>
          </button>
        )}
      </div>

      {/* Secondary controls */}
      <div className="flex items-center justify-center space-x-4">
        {/* Delete recording */}
        {hasRecording && (
          <button
            onClick={onDelete}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-error-red/10 text-error-red hover:bg-error-red/20 transition-colors"
          >
            <Trash2 className="w-5 h-5" />
            <span>Delete</span>
          </button>
        )}

        {/* Download recording */}
        {hasRecording && (
          <button className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
            <Download className="w-5 h-5" />
            <span>Download</span>
          </button>
        )}

        {/* Reset */}
        <button className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
          <RotateCcw className="w-5 h-5" />
          <span>Reset</span>
        </button>

        {/* Settings */}
        <button className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </button>
      </div>

      {/* Recording status indicators */}
      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
        <div className="text-center">
          <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${
            recordingState === 'recording' ? 'bg-success-green animate-pulse' : 'bg-white/20'
          }`} />
          <div className="text-xs text-soft-cream/60">Microphone</div>
          <div className="text-sm font-medium">
            {recordingState === 'recording' ? 'Active' : 'Ready'}
          </div>
        </div>

        <div className="text-center">
          <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${
            hasRecording ? 'bg-success-green' : 'bg-white/20'
          }`} />
          <div className="text-xs text-soft-cream/60">Recording</div>
          <div className="text-sm font-medium">
            {hasRecording ? 'Saved' : 'None'}
          </div>
        </div>

        <div className="text-center">
          <div className="w-3 h-3 rounded-full bg-subtle-cyan mx-auto mb-2" />
          <div className="text-xs text-soft-cream/60">Quality</div>
          <div className="text-sm font-medium">HD</div>
        </div>
      </div>

      {/* Recording tips */}
      <div className="p-4 rounded-lg bg-gradient-to-r from-electric-violet/10 to-subtle-cyan/10">
        <div className="flex items-start space-x-3">
          <Mic className="w-5 h-5 text-subtle-cyan flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-medium mb-1">Recording Tips</div>
            <ul className="text-xs text-soft-cream/60 space-y-1">
              <li>• Speak clearly and at a consistent volume</li>
              <li>• Keep the microphone 6-12 inches from your mouth</li>
              <li>• Record in a quiet environment for best results</li>
              <li>• Press pause if you need to take a break</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Keyboard shortcuts */}
      <div className="text-center text-xs text-soft-cream/40">
        <div className="inline-flex items-center space-x-4">
          <div>
            <kbd className="px-2 py-1 bg-white/10 rounded">Space</kbd>
            <span className="ml-2">Start/Stop</span>
          </div>
          <div>
            <kbd className="px-2 py-1 bg-white/10 rounded">P</kbd>
            <span className="ml-2">Pause/Resume</span>
          </div>
          <div>
            <kbd className="px-2 py-1 bg-white/10 rounded">ESC</kbd>
            <span className="ml-2">Cancel</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RecordingControls