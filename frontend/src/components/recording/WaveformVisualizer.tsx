import React, { useEffect, useState } from 'react'
import { Volume2 } from 'lucide-react'

interface WaveformVisualizerProps {
  audioLevels: number[]
  isRecording: boolean
  duration: number
}

const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  audioLevels,
  isRecording,
  duration,
}) => {
  const [waveformBars, setWaveformBars] = useState<number[]>([])
  const [peakLevel, setPeakLevel] = useState(0)

  // Update waveform visualization
  useEffect(() => {
    if (isRecording && audioLevels.length > 0) {
      // Keep last 60 bars for visualization
      const recentLevels = audioLevels.slice(-60)
      setWaveformBars(recentLevels)
      
      // Update peak level
      const currentPeak = Math.max(...recentLevels)
      setPeakLevel(prev => Math.max(prev, currentPeak))
    } else if (!isRecording && audioLevels.length > 0) {
      // Show recorded waveform
      setWaveformBars(audioLevels)
    } else {
      // Show empty waveform
      setWaveformBars(Array(40).fill(0))
    }
  }, [audioLevels, isRecording])

  // Generate waveform bars
  const renderWaveformBars = () => {
    const maxBars = 40
    const step = Math.max(1, Math.floor(waveformBars.length / maxBars))
    const bars: number[] = []

    for (let i = 0; i < maxBars; i++) {
      const startIdx = i * step
      const endIdx = Math.min(startIdx + step, waveformBars.length)
      if (startIdx < waveformBars.length) {
        const segment = waveformBars.slice(startIdx, endIdx)
        const avgLevel = segment.length > 0 
          ? segment.reduce((sum, level) => sum + level, 0) / segment.length 
          : 0
        bars.push(avgLevel)
      } else {
        bars.push(0)
      }
    }

    return bars
  }

  const bars = renderWaveformBars()
  const maxBarHeight = 80

  return (
    <div className="space-y-4">
      {/* Waveform container */}
      <div className="relative">
        {/* Background grid */}
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/5" />
        </div>
        
        {/* Waveform bars */}
        <div className="relative h-24 flex items-end justify-between px-2">
          {bars.map((level, index) => {
            const height = Math.max(4, (level / 100) * maxBarHeight)
            const isActive = isRecording && index === bars.length - 1
            const opacity = isRecording ? 1 : 0.7
            
            return (
              <div
                key={index}
                className="flex-1 mx-0.5 relative group"
                style={{ height: `${maxBarHeight}px` }}
              >
                {/* Bar */}
                <div
                  className={`
                    w-full rounded-t-lg transition-all duration-100
                    ${isActive 
                      ? 'bg-gradient-to-t from-error-red to-halloween-orange animate-pulse' 
                      : 'bg-gradient-to-t from-electric-violet to-subtle-cyan'
                    }
                  `}
                  style={{
                    height: `${height}px`,
                    opacity,
                    transition: 'height 0.1s ease',
                  }}
                />
                
                {/* Time marker */}
                {index % 10 === 0 && (
                  <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-soft-cream/40">
                    {Math.floor((index / bars.length) * duration)}s
                  </div>
                )}
                
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-dark-slate border border-white/10 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                  {level.toFixed(1)}% • Bar {index + 1}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Waveform info */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center space-x-4">
          {/* Peak level */}
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-error-red to-halloween-orange" />
            <div>
              <div className="text-soft-cream/60">Peak Level</div>
              <div className="font-medium">{peakLevel.toFixed(1)}%</div>
            </div>
          </div>
          
          {/* Current level */}
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-electric-violet to-subtle-cyan" />
            <div>
              <div className="text-soft-cream/60">Current</div>
              <div className="font-medium">
                {audioLevels.length > 0 
                  ? `${audioLevels[audioLevels.length - 1].toFixed(1)}%` 
                  : '0%'
                }
              </div>
            </div>
          </div>
        </div>
        
        {/* Status */}
        <div className="flex items-center space-x-2">
          <Volume2 className="w-4 h-4 text-subtle-cyan" />
          <span className="text-soft-cream/60">
            {isRecording ? 'Live monitoring' : 'Waveform display'}
          </span>
        </div>
      </div>

      {/* Recording progress */}
      {isRecording && (
        <div className="pt-2">
          <div className="flex items-center justify-between text-xs text-soft-cream/60 mb-1">
            <span>Recording progress</span>
            <span>{bars.length}/{bars.length} bars</span>
          </div>
          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-halloween-orange to-electric-violet transition-all duration-300"
              style={{ width: '100%' }}
            />
          </div>
        </div>
      )}

      {/* Waveform controls */}
      <div className="flex items-center justify-between pt-4 border-t border-white/10">
        <div className="text-xs text-soft-cream/60">
          {isRecording ? 'Real-time audio visualization' : 'Recorded waveform'}
        </div>
        <div className="flex items-center space-x-2">
          <button className="text-xs text-soft-cream/60 hover:text-white transition-colors">
            Zoom in
          </button>
          <button className="text-xs text-soft-cream/60 hover:text-white transition-colors">
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}

export default WaveformVisualizer