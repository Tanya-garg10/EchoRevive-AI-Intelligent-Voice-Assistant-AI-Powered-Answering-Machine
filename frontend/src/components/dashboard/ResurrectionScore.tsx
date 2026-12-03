import React, { useState } from 'react'
import { Sparkles, Info, ChevronDown, ChevronUp } from 'lucide-react'

interface ResurrectionScoreProps {
  score: number
}

const ResurrectionScore: React.FC<ResurrectionScoreProps> = ({ score }) => {
  const [isExpanded, setIsExpanded] = useState(false)

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-success-green'
    if (score >= 75) return 'text-warning-amber'
    if (score >= 60) return 'text-halloween-orange'
    return 'text-error-red'
  }

  const getScoreDescription = (score: number) => {
    if (score >= 90) return 'Excellent'
    if (score >= 75) return 'Good'
    if (score >= 60) return 'Fair'
    return 'Needs Improvement'
  }

  const componentScores = [
    { name: 'Transcription', score: 95, weight: 0.35 },
    { name: 'Intent Identification', score: 88, weight: 0.25 },
    { name: 'Action Extraction', score: 82, weight: 0.25 },
    { name: 'Response Readiness', score: 83, weight: 0.15 },
  ]

  return (
    <div className="p-4 rounded-lg bg-gradient-to-br from-midnight-purple/50 to-electric-violet/20 border border-electric-violet/20">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-subtle-cyan" />
          <div>
            <div className="text-sm font-semibold">Message Resurrection Score</div>
            <div className="text-xs text-soft-cream/60">AI processing effectiveness</div>
          </div>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-soft-cream/40 hover:text-soft-cream/70 transition-colors"
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Main score display */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-baseline space-x-2">
          <div className={`text-3xl font-bold ${getScoreColor(score)}`}>
            {score}
          </div>
          <div className="text-sm text-soft-cream/60">/100</div>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(score)}/20 ${getScoreColor(score)}`}>
          {getScoreDescription(score)}
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative h-2 bg-white/10 rounded-full overflow-hidden mb-4">
        <div 
          className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-electric-violet to-subtle-cyan transition-all duration-1000`}
          style={{ width: `${score}%` }}
        />
      </div>

      {/* Expanded details */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="space-y-3">
            {componentScores.map((component, index) => (
              <div key={index} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <span className="text-soft-cream/90">{component.name}</span>
                    <span className="text-xs text-soft-cream/40">({(component.weight * 100).toFixed(0)}%)</span>
                  </div>
                  <span className="font-medium">{component.score}%</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-electric-violet to-subtle-cyan"
                    style={{ width: `${component.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Info note */}
          <div className="mt-4 p-3 rounded-lg bg-white/5">
            <div className="flex items-start space-x-2">
              <Info className="w-4 h-4 text-subtle-cyan flex-shrink-0 mt-0.5" />
              <div className="text-xs text-soft-cream/60">
                This score measures how effectively AI transforms voice messages into actionable intelligence.
                Higher scores indicate better transcription, understanding, and actionable output.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <div className="text-center p-2 rounded-lg bg-white/5">
          <div className="text-xs text-soft-cream/60">This Week</div>
          <div className="text-lg font-bold text-gradient-primary">+2.4%</div>
        </div>
        <div className="text-center p-2 rounded-lg bg-white/5">
          <div className="text-xs text-soft-cream/60">Avg Score</div>
          <div className="text-lg font-bold text-gradient-accent">85.2</div>
        </div>
      </div>
    </div>
  )
}

export default ResurrectionScore