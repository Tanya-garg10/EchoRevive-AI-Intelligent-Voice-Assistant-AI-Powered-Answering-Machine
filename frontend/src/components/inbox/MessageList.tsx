import React, { useState } from 'react'
import { 
  Play, 
  Pause, 
  Eye, 
  EyeOff, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  MoreVertical,
  User,
  Phone,
  Calendar,
  Tag,
  Star
} from 'lucide-react'
import { VoicemailMessage } from '../../types/voicemail'

interface MessageListProps {
  messages: VoicemailMessage[]
  selectedMessage: VoicemailMessage | null
  onSelect: (message: VoicemailMessage) => void
  onMarkAsRead: (messageId: string) => void
  onDelete: (messageId: string) => void
  onArchive: (messageId: string) => void
}

const MessageList: React.FC<MessageListProps> = ({
  messages,
  selectedMessage,
  onSelect,
  onMarkAsRead,
  onDelete,
  onArchive,
}) => {
  const [playingMessage, setPlayingMessage] = useState<string | null>(null)
  const [selectedMessages, setSelectedMessages] = useState<Set<string>>(new Set())

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const messageDate = new Date(date)
    
    if (messageDate.toDateString() === now.toDateString()) {
      return `Today, ${messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    }
    
    const yesterday = new Date(now)
    yesterday.setDate(yesterday.getDate() - 1)
    if (messageDate.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    }
    
    return messageDate.toLocaleDateString([], { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-error-red'
      case 'high': return 'bg-halloween-orange'
      case 'normal': return 'bg-warning-amber'
      case 'low': return 'bg-success-green'
      default: return 'bg-soft-cream/30'
    }
  }

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return <AlertTriangle className="w-3 h-3" />
      case 'high': return <AlertTriangle className="w-3 h-3" />
      case 'normal': return <CheckCircle className="w-3 h-3" />
      case 'low': return <CheckCircle className="w-3 h-3" />
      default: return null
    }
  }

  const toggleSelectMessage = (messageId: string) => {
    const newSelected = new Set(selectedMessages)
    if (newSelected.has(messageId)) {
      newSelected.delete(messageId)
    } else {
      newSelected.add(messageId)
    }
    setSelectedMessages(newSelected)
  }

  const toggleSelectAll = () => {
    if (selectedMessages.size === messages.length) {
      setSelectedMessages(new Set())
    } else {
      setSelectedMessages(new Set(messages.map(m => m.id)))
    }
  }

  const handlePlayPause = (messageId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setPlayingMessage(playingMessage === messageId ? null : messageId)
  }

  const handleAction = (messageId: string, action: string, e: React.MouseEvent) => {
    e.stopPropagation()
    switch (action) {
      case 'read':
        onMarkAsRead(messageId)
        break
      case 'delete':
        onDelete(messageId)
        break
      case 'archive':
        onArchive(messageId)
        break
    }
  }

  return (
    <div className="card-glass">
      {/* List header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={selectedMessages.size === messages.length && messages.length > 0}
              onChange={toggleSelectAll}
              className="w-4 h-4 rounded border-white/20 bg-white/10 checked:bg-electric-violet"
            />
            <span className="text-sm text-soft-cream/60">
              {selectedMessages.size > 0 
                ? `${selectedMessages.size} selected` 
                : `${messages.length} messages`
              }
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button className="text-xs text-soft-cream/60 hover:text-white transition-colors">
              Sort by: Newest
            </button>
          </div>
        </div>
      </div>

      {/* Messages list */}
      <div className="divide-y divide-white/10">
        {messages.map((message) => {
          const isSelected = selectedMessage?.id === message.id
          const isPlaying = playingMessage === message.id
          const isChecked = selectedMessages.has(message.id)

          return (
            <div
              key={message.id}
              onClick={() => onSelect(message)}
              className={`
                p-4 transition-all duration-200 cursor-pointer
                ${isSelected 
                  ? 'bg-gradient-to-r from-electric-violet/10 to-subtle-cyan/10 border-l-4 border-electric-violet' 
                  : 'hover:bg-white/5'
                }
                ${message.status === 'unread' ? 'bg-white/2' : ''}
              `}
            >
              <div className="flex items-start space-x-4">
                {/* Checkbox */}
                <div className="pt-1">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleSelectMessage(message.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-4 h-4 rounded border-white/20 bg-white/10 checked:bg-electric-violet"
                  />
                </div>

                {/* Play button */}
                <button
                  onClick={(e) => handlePlayPause(message.id, e)}
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
                    ${isPlaying 
                      ? 'bg-gradient-accent text-white' 
                      : 'bg-white/10 hover:bg-white/20'
                    }
                  `}
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5" />
                  )}
                </button>

                {/* Message info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className={`font-medium ${message.status === 'unread' ? 'text-white' : 'text-soft-cream/90'}`}>
                          {message.senderName}
                        </h3>
                        {message.status === 'unread' && (
                          <div className="w-2 h-2 rounded-full bg-subtle-cyan animate-pulse" />
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-3 text-sm text-soft-cream/60 mb-2">
                        <div className="flex items-center space-x-1">
                          <Phone className="w-3 h-3" />
                          <span>{message.senderPhone}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{formatDate(message.timestamp)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span>•</span>
                          <span>{formatDuration(message.duration)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Priority and actions */}
                    <div className="flex items-center space-x-2">
                      <div className={`px-2 py-1 rounded-full text-xs flex items-center space-x-1 ${getPriorityColor(message.priority)}/20 ${getPriorityColor(message.priority).replace('bg-', 'text-')}`}>
                        {getPriorityIcon(message.priority)}
                        <span className="capitalize">{message.priority}</span>
                      </div>
                      
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            // Show action menu
                          }}
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Transcription preview */}
                  <div className="mb-3">
                    <p className="text-sm text-soft-cream/70 line-clamp-2">
                      {message.transcription}
                    </p>
                  </div>

                  {/* Tags and AI info */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* AI confidence */}
                    <div className="flex items-center space-x-1 px-2 py-1 rounded-full bg-white/5 text-xs">
                      <Star className="w-3 h-3 text-subtle-cyan" />
                      <span>{message.aiAnalysis.confidence}% AI confidence</span>
                    </div>

                    {/* Tasks indicator */}
                    {message.aiAnalysis.tasks.length > 0 && (
                      <div className="flex items-center space-x-1 px-2 py-1 rounded-full bg-success-green/10 text-success-green text-xs">
                        <CheckCircle className="w-3 h-3" />
                        <span>{message.aiAnalysis.tasks.length} task(s)</span>
                      </div>
                    )}

                    {/* Sentiment */}
                    <div className={`px-2 py-1 rounded-full text-xs ${
                      message.aiAnalysis.sentiment === 'urgent' ? 'bg-error-red/10 text-error-red' :
                      message.aiAnalysis.sentiment === 'positive' ? 'bg-success-green/10 text-success-green' :
                      'bg-white/5 text-soft-cream/60'
                    }`}>
                      {message.aiAnalysis.sentiment}
                    </div>

                    {/* Custom tags */}
                    {message.tags?.map(tag => (
                      <div key={tag} className="flex items-center space-x-1 px-2 py-1 rounded-full bg-electric-violet/10 text-electric-violet text-xs">
                        <Tag className="w-3 h-3" />
                        <span>{tag}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick actions footer */}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
                <div className="flex items-center space-x-3 text-xs text-soft-cream/60">
                  <button
                    onClick={(e) => handleAction(message.id, 'read', e)}
                    className="flex items-center space-x-1 hover:text-white transition-colors"
                  >
                    {message.status === 'unread' ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    <span>{message.status === 'unread' ? 'Mark as read' : 'Mark as unread'}</span>
                  </button>
                  
                  <button
                    onClick={(e) => handleAction(message.id, 'archive', e)}
                    className="flex items-center space-x-1 hover:text-white transition-colors"
                  >
                    <Calendar className="w-3 h-3" />
                    <span>Archive</span>
                  </button>
                </div>

                <button
                  onClick={(e) => handleAction(message.id, 'delete', e)}
                  className="text-xs text-error-red hover:text-error-red/80 transition-colors flex items-center space-x-1"
                >
                  <span>Delete</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty state */}
      {messages.length === 0 && (
        <div className="p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
            <Phone className="w-8 h-8 text-soft-cream/40" />
          </div>
          <h3 className="text-lg font-semibold mb-2 text-soft-cream/90">No messages found</h3>
          <p className="text-soft-cream/60 mb-4">
            Try adjusting your filters or record a new message
          </p>
          <button className="btn-secondary">
            Record New Message
          </button>
        </div>
      )}

      {/* Pagination */}
      {messages.length > 0 && (
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div className="text-sm text-soft-cream/60">
              Showing {messages.length} of 142 messages
            </div>
            <div className="flex items-center space-x-2">
              <button className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-sm">
                Previous
              </button>
              <button className="px-3 py-1 rounded-lg bg-gradient-primary text-white text-sm">
                1
              </button>
              <button className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-sm">
                2
              </button>
              <button className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-sm">
                3
              </button>
              <span className="text-soft-cream/60">...</span>
              <button className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-sm">
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MessageList