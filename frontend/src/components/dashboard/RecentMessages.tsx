import React from 'react'
import { Phone, Clock, User, AlertTriangle, CheckCircle, Play, Eye } from 'lucide-react'

const RecentMessages: React.FC = () => {
  const messages = [
    {
      id: 1,
      sender: 'John Smith',
      phone: '+1 (555) 123-4567',
      time: '10:30 AM',
      duration: '1:45',
      priority: 'high' as const,
      transcription: 'Need to discuss the quarterly report urgently. Please call back before 3 PM.',
      status: 'unread' as const,
      aiConfidence: 96,
    },
    {
      id: 2,
      sender: 'Sarah Johnson',
      phone: '+1 (555) 987-6543',
      time: '9:15 AM',
      duration: '2:30',
      priority: 'normal' as const,
      transcription: 'Following up on our meeting yesterday. The documents are ready for review.',
      status: 'read' as const,
      aiConfidence: 94,
    },
    {
      id: 3,
      sender: 'Michael Chen',
      phone: '+1 (555) 456-7890',
      time: 'Yesterday, 4:45 PM',
      duration: '0:45',
      priority: 'urgent' as const,
      transcription: 'Client emergency - system outage affecting production. Immediate callback needed.',
      status: 'unread' as const,
      aiConfidence: 98,
    },
    {
      id: 4,
      sender: 'Emily Wilson',
      phone: '+1 (555) 234-5678',
      time: 'Yesterday, 2:20 PM',
      duration: '3:15',
      priority: 'normal' as const,
      transcription: 'Thanks for the quick response yesterday. Can we schedule a follow-up for next week?',
      status: 'read' as const,
      aiConfidence: 92,
    },
    {
      id: 5,
      sender: 'Robert Davis',
      phone: '+1 (555) 876-5432',
      time: 'Yesterday, 11:10 AM',
      duration: '1:20',
      priority: 'low' as const,
      transcription: 'Just checking in about the project timeline. No rush on this one.',
      status: 'read' as const,
      aiConfidence: 89,
    },
  ]

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-error-red'
      case 'high': return 'bg-halloween-orange'
      case 'normal': return 'bg-warning-amber'
      case 'low': return 'bg-success-green'
      default: return 'bg-soft-cream/30'
    }
  }

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'Urgent'
      case 'high': return 'High'
      case 'normal': return 'Normal'
      case 'low': return 'Low'
      default: return 'Unknown'
    }
  }

  return (
    <div className="space-y-4">
      {/* Table header */}
      <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-soft-cream/60 border-b border-white/10">
        <div className="col-span-4">Sender</div>
        <div className="col-span-2">Time</div>
        <div className="col-span-2">Priority</div>
        <div className="col-span-2">AI Confidence</div>
        <div className="col-span-2 text-right">Actions</div>
      </div>

      {/* Messages list */}
      <div className="space-y-2">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`
              grid grid-cols-12 gap-4 px-4 py-3 rounded-lg transition-all duration-200
              ${message.status === 'unread' 
                ? 'bg-gradient-to-r from-electric-violet/5 to-subtle-cyan/5 border border-electric-violet/10' 
                : 'bg-white/5 hover:bg-white/10'
              }
            `}
          >
            {/* Sender */}
            <div className="col-span-4">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  message.priority === 'urgent' ? 'bg-gradient-to-br from-error-red to-halloween-orange' :
                  message.priority === 'high' ? 'bg-gradient-to-br from-halloween-orange to-warning-amber' :
                  'bg-gradient-to-br from-electric-violet to-subtle-cyan'
                }`}>
                  <User className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-medium">{message.sender}</div>
                  <div className="text-xs text-soft-cream/60 flex items-center">
                    <Phone className="w-3 h-3 mr-1" />
                    {message.phone}
                  </div>
                </div>
              </div>
            </div>

            {/* Time */}
            <div className="col-span-2">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-soft-cream/40" />
                <div>
                  <div className="text-sm">{message.time}</div>
                  <div className="text-xs text-soft-cream/60">{message.duration}</div>
                </div>
              </div>
            </div>

            {/* Priority */}
            <div className="col-span-2">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${getPriorityColor(message.priority)}`} />
                <span className={`text-sm font-medium ${
                  message.priority === 'urgent' ? 'text-error-red' :
                  message.priority === 'high' ? 'text-halloween-orange' :
                  message.priority === 'normal' ? 'text-warning-amber' :
                  'text-success-green'
                }`}>
                  {getPriorityText(message.priority)}
                </span>
              </div>
              {message.priority === 'urgent' && (
                <div className="flex items-center mt-1">
                  <AlertTriangle className="w-3 h-3 text-error-red mr-1" />
                  <span className="text-xs text-error-red">Immediate action</span>
                </div>
              )}
            </div>

            {/* AI Confidence */}
            <div className="col-span-2">
              <div className="flex items-center space-x-2">
                <div className="relative w-10 h-10">
                  <svg className="w-10 h-10" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.1)"
                      strokeWidth="3"
                    />
                    <path
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="url(#gradient)"
                      strokeWidth="3"
                      strokeDasharray={`${message.aiConfidence}, 100`}
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#8A2BE2" />
                        <stop offset="100%" stopColor="#00D4FF" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                    {message.aiConfidence}%
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="col-span-2 flex items-center justify-end space-x-2">
              <button className="btn-icon">
                <Play className="w-4 h-4" />
              </button>
              <button className="btn-icon">
                <Eye className="w-4 h-4" />
              </button>
              <button className="btn-icon">
                <CheckCircle className="w-4 h-4" />
              </button>
            </div>

            {/* Transcription preview (hidden on small screens) */}
            <div className="col-span-12 mt-2 pt-2 border-t border-white/10 hidden md:block">
              <div className="text-sm text-soft-cream/70 line-clamp-2">
                "{message.transcription}"
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* View all button */}
      <div className="pt-4 border-t border-white/10">
        <button className="w-full py-3 rounded-lg glass-effect text-center hover:bg-white/10 transition-all duration-200">
          <span className="text-gradient-primary font-medium">View All Messages</span>
        </button>
      </div>
    </div>
  )
}

export default RecentMessages