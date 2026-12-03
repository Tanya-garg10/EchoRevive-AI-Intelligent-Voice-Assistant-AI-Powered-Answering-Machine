import React, { useState } from 'react'
import { Play, Pause, Volume2, Calendar, Phone, User, Clock, CheckCircle, Brain, MessageSquare, ArrowRight } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const DemoPreview: React.FC = () => {
  const { enterDemoMode } = useAuth()
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration] = useState(45) // 45 seconds demo

  const demoMessage = {
    sender: 'John Smith',
    time: '2:30 PM',
    transcription: "Hi, this is John from TechCorp. I need to reschedule tomorrow's product demo to 3 PM instead of 2 PM. Please call me back at 555-0123 to confirm. Also, can you send over the latest specifications document?",
    summary: 'Caller wants to reschedule product demo and requests document.',
    intent: 'Appointment Rescheduling & Document Request',
    priority: 'High',
    entities: ['John Smith', 'TechCorp', 'Tomorrow', '3 PM', '555-0123'],
    tasks: [
      'Call John back at 555-0123',
      'Reschedule product demo to 3 PM',
      'Send specifications document',
    ],
    suggestedReply: "Hi John, thanks for your message. I've rescheduled tomorrow's product demo to 3 PM and will send over the specifications document shortly. I'll give you a call now at 555-0123 to confirm everything.",
  }

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying)
    if (!isPlaying) {
      // Simulate playback
      const interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) {
            clearInterval(interval)
            setIsPlaying(false)
            return 0
          }
          return prev + 1
        })
      }, 1000)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <section className="py-16 bg-gradient-to-b from-dark-slate to-midnight-purple">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gradient-accent">
            Interactive Demo Preview
          </h2>
          <p className="text-xl text-soft-cream/80 max-w-3xl mx-auto">
            See how EchoRevive transforms a real voicemail into actionable intelligence.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Left: Audio Player & Original Message */}
          <div className="card-glass">
            <div className="p-6">
              <h3 className="text-2xl font-bold mb-6 text-gradient-primary">
                Original Voice Message
              </h3>
              
              {/* Audio player */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 rounded-full bg-gradient-accent flex items-center justify-center">
                      <Phone className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold">Incoming Call</div>
                      <div className="text-sm text-soft-cream/60">Voicemail Recording</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-soft-cream/60" />
                    <span className="text-sm text-soft-cream/60">{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Waveform visualization */}
                <div className="h-16 bg-white/5 rounded-lg mb-4 flex items-center px-4">
                  {Array.from({ length: 40 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 mx-0.5 bg-gradient-to-t from-electric-violet to-subtle-cyan rounded-full"
                      style={{
                        height: `${20 + Math.sin(i * 0.5) * 15 + (isPlaying ? Math.random() * 10 : 0)}%`,
                        opacity: isPlaying && i < (currentTime / duration) * 40 ? 1 : 0.5,
                        transition: 'all 0.1s ease',
                      }}
                    />
                  ))}
                </div>

                {/* Playback controls */}
                <div className="flex items-center justify-between">
                  <div className="text-sm text-soft-cream/60">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={handlePlayPause}
                      className="w-12 h-12 rounded-full bg-gradient-accent flex items-center justify-center hover:scale-105 transition-transform"
                    >
                      {isPlaying ? (
                        <Pause className="w-5 h-5 text-white" />
                      ) : (
                        <Play className="w-5 h-5 text-white" />
                      )}
                    </button>
                    
                    <button className="w-10 h-10 rounded-full glass-effect flex items-center justify-center">
                      <Volume2 className="w-4 h-4 text-soft-cream/70" />
                    </button>
                  </div>
                  
                  <div className="text-sm text-soft-cream/60">
                    Quality: 92%
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-halloween-orange to-electric-violet transition-all duration-300"
                      style={{ width: `${(currentTime / duration) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Transcription preview */}
              <div>
                <h4 className="text-lg font-semibold mb-3 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-subtle-cyan" />
                  Transcription Preview
                </h4>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-soft-cream/80 text-sm leading-relaxed">
                    "{demoMessage.transcription}"
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: AI Intelligence Results */}
          <div className="card-glass">
            <div className="p-6">
              <h3 className="text-2xl font-bold mb-6 text-gradient-primary">
                AI Intelligence Analysis
              </h3>
              
              {/* Sender info */}
              <div className="flex items-center justify-between mb-6 p-4 bg-white/5 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold">{demoMessage.sender}</div>
                    <div className="text-sm text-soft-cream/60">{demoMessage.time}</div>
                  </div>
                </div>
                
                <div className={`badge ${demoMessage.priority === 'High' ? 'badge-high' : 'badge-normal'}`}>
                  {demoMessage.priority} Priority
                </div>
              </div>

              {/* AI Analysis Sections */}
              <div className="space-y-6">
                {/* Summary */}
                <div>
                  <h4 className="text-lg font-semibold mb-2 flex items-center">
                    <FileText className="w-4 h-4 mr-2 text-subtle-cyan" />
                    AI Summary
                  </h4>
                  <p className="text-soft-cream/80 bg-white/5 rounded-lg p-3">
                    {demoMessage.summary}
                  </p>
                </div>

                {/* Intent & Entities */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-lg font-semibold mb-2 flex items-center">
                      <Brain className="w-4 h-4 mr-2 text-electric-violet" />
                      Detected Intent
                    </h4>
                    <div className="bg-white/5 rounded-lg p-3">
                      <div className="text-soft-cream/80">{demoMessage.intent}</div>
                      <div className="text-xs text-soft-cream/60 mt-1">Confidence: 94%</div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold mb-2 flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-halloween-orange" />
                      Extracted Entities
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {demoMessage.entities.map((entity, index) => (
                        <span key={index} className="px-3 py-1 bg-white/10 rounded-full text-sm">
                          {entity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Tasks */}
                <div>
                  <h4 className="text-lg font-semibold mb-2 flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2 text-success-green" />
                    Extracted Tasks
                  </h4>
                  <div className="space-y-2">
                    {demoMessage.tasks.map((task, index) => (
                      <div key={index} className="flex items-center space-x-3 bg-white/5 rounded-lg p-3">
                        <div className="w-6 h-6 rounded-full bg-gradient-primary flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-white" />
                        </div>
                        <span className="text-soft-cream/80">{task}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Suggested Reply */}
                <div>
                  <h4 className="text-lg font-semibold mb-2 flex items-center">
                    <MessageSquare className="w-4 h-4 mr-2 text-subtle-cyan" />
                    Suggested Reply
                  </h4>
                  <div className="bg-gradient-to-br from-electric-violet/10 to-subtle-cyan/10 rounded-lg p-4 border border-electric-violet/20">
                    <p className="text-soft-cream/80 mb-3">{demoMessage.suggestedReply}</p>
                    <div className="flex items-center justify-between text-sm text-soft-cream/60">
                      <div>Tone: Professional • Confidence: 92%</div>
                      <button className="text-subtle-cyan hover:text-electric-violet transition-colors">
                        Generate Voice Response →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <button
            onClick={enterDemoMode}
            className="btn-primary text-lg px-8 py-4 flex items-center justify-center space-x-2 mx-auto group"
          >
            <span>Try Full Demo with Interactive Features</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <p className="text-soft-cream/60 mt-4">
            Experience the complete EchoRevive workflow with interactive recording, AI analysis, and task management.
          </p>
        </div>
      </div>
    </section>
  )
}

// Need to import FileText icon
import { FileText } from 'lucide-react'

export default DemoPreview