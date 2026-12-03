import React, { useState } from 'react'
import { 
  Search, 
  Filter, 
  Download, 
  Archive, 
  Trash2, 
  Phone, 
  Calendar,
  User,
  Clock,
  AlertTriangle,
  CheckCircle,
  Play,
  Pause,
  Eye,
  EyeOff,
  ChevronDown,
  MoreVertical
} from 'lucide-react'
import MessageList from '../components/inbox/MessageList'
import MessageDetail from '../components/inbox/MessageDetail'
import SearchFilters from '../components/inbox/SearchFilters'
import { VoicemailMessage } from '../types/voicemail'

const VoicemailInbox: React.FC = () => {
  const [selectedMessage, setSelectedMessage] = useState<VoicemailMessage | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list')

  // Mock data for demonstration
  const mockMessages: VoicemailMessage[] = [
    {
      id: '1',
      senderName: 'John Smith',
      senderPhone: '+1 (555) 123-4567',
      timestamp: new Date('2026-12-02T10:30:00'),
      duration: 105,
      priority: 'urgent',
      status: 'unread',
      transcription: 'Need to discuss the quarterly report urgently. Please call back before 3 PM. There are critical issues that need immediate attention.',
      summary: 'Urgent callback request for quarterly report',
      aiAnalysis: {
        confidence: 96,
        intent: 'callback_request',
        entities: ['John Smith', 'quarterly report', '3 PM'],
        tasks: ['Call back before 3 PM', 'Review quarterly report'],
        sentiment: 'urgent'
      },
      audioUrl: 'https://example.com/audio1.mp3'
    },
    {
      id: '2',
      senderName: 'Sarah Johnson',
      senderPhone: '+1 (555) 987-6543',
      timestamp: new Date('2026-12-02T09:15:00'),
      duration: 150,
      priority: 'high',
      status: 'read',
      transcription: 'Following up on our meeting yesterday. The documents are ready for review. Please let me know when you have time this week.',
      summary: 'Document review follow-up',
      aiAnalysis: {
        confidence: 94,
        intent: 'follow_up',
        entities: ['Sarah Johnson', 'documents', 'this week'],
        tasks: ['Review documents', 'Schedule meeting'],
        sentiment: 'positive'
      },
      audioUrl: 'https://example.com/audio2.mp3'
    },
    {
      id: '3',
      senderName: 'Michael Chen',
      senderPhone: '+1 (555) 456-7890',
      timestamp: new Date('2026-12-01T16:45:00'),
      duration: 45,
      priority: 'urgent',
      status: 'unread',
      transcription: 'Client emergency - system outage affecting production. Immediate callback needed. This is impacting multiple customers.',
      summary: 'System outage emergency',
      aiAnalysis: {
        confidence: 98,
        intent: 'emergency',
        entities: ['Michael Chen', 'system outage', 'production'],
        tasks: ['Immediate callback', 'Investigate outage'],
        sentiment: 'urgent'
      },
      audioUrl: 'https://example.com/audio3.mp3'
    },
    {
      id: '4',
      senderName: 'Emily Wilson',
      senderPhone: '+1 (555) 234-5678',
      timestamp: new Date('2026-12-01T14:20:00'),
      duration: 195,
      priority: 'normal',
      status: 'read',
      transcription: 'Thanks for the quick response yesterday. Can we schedule a follow-up for next week? Also, please send me the updated project timeline.',
      summary: 'Follow-up scheduling request',
      aiAnalysis: {
        confidence: 92,
        intent: 'scheduling',
        entities: ['Emily Wilson', 'next week', 'project timeline'],
        tasks: ['Schedule follow-up', 'Send project timeline'],
        sentiment: 'positive'
      },
      audioUrl: 'https://example.com/audio4.mp3'
    },
    {
      id: '5',
      senderName: 'Robert Davis',
      senderPhone: '+1 (555) 876-5432',
      timestamp: new Date('2026-12-01T11:10:00'),
      duration: 80,
      priority: 'low',
      status: 'read',
      transcription: 'Just checking in about the project timeline. No rush on this one. Let me know when you have an update.',
      summary: 'Project timeline check-in',
      aiAnalysis: {
        confidence: 89,
        intent: 'inquiry',
        entities: ['Robert Davis', 'project timeline'],
        tasks: ['Update project timeline'],
        sentiment: 'neutral'
      },
      audioUrl: 'https://example.com/audio5.mp3'
    }
  ]

  const stats = {
    total: mockMessages.length,
    unread: mockMessages.filter(m => m.status === 'unread').length,
    urgent: mockMessages.filter(m => m.priority === 'urgent').length,
    today: mockMessages.filter(m => 
      m.timestamp.toDateString() === new Date().toDateString()
    ).length,
  }

  const handleMessageSelect = (message: VoicemailMessage) => {
    setSelectedMessage(message)
    setViewMode('detail')
  }

  const handleBackToList = () => {
    setViewMode('list')
    setSelectedMessage(null)
  }

  const handleMarkAsRead = (messageId: string) => {
    // Implementation would update message status
    console.log('Mark as read:', messageId)
  }

  const handleDelete = (messageId: string) => {
    // Implementation would delete message
    console.log('Delete:', messageId)
  }

  const handleArchive = (messageId: string) => {
    // Implementation would archive message
    console.log('Archive:', messageId)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-gradient-primary">
            Smart Voicemail Inbox
          </h1>
          <p className="text-soft-cream/70">
            AI-powered message management with intelligent filtering
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <button className="btn-primary flex items-center space-x-2">
            <Phone className="w-5 h-5" />
            <span>New Recording</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card-glass">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-gradient-primary">{stats.total}</div>
                <div className="text-sm text-soft-cream/60">Total Messages</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-primary/20 flex items-center justify-center">
                <Phone className="w-5 h-5 text-electric-violet" />
              </div>
            </div>
          </div>
        </div>

        <div className="card-glass">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-gradient-accent">{stats.unread}</div>
                <div className="text-sm text-soft-cream/60">Unread</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-halloween-orange/20 flex items-center justify-center">
                <EyeOff className="w-5 h-5 text-halloween-orange" />
              </div>
            </div>
          </div>
        </div>

        <div className="card-glass">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-error-red">{stats.urgent}</div>
                <div className="text-sm text-soft-cream/60">Urgent</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-error-red/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-error-red" />
              </div>
            </div>
          </div>
        </div>

        <div className="card-glass">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-subtle-cyan">{stats.today}</div>
                <div className="text-sm text-soft-cream/60">Today</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-subtle-cyan/20 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-subtle-cyan" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card-glass">
        <div className="p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-soft-cream/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages, names, or keywords..."
                className="input-field pl-10 w-full"
              />
            </div>

            {/* Filter button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`btn-secondary flex items-center space-x-2 ${
                showFilters ? 'bg-electric-violet/10 border-electric-violet' : ''
              }`}
            >
              <Filter className="w-5 h-5" />
              <span>Filters</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              <button className="btn-icon" title="Download selected">
                <Download className="w-5 h-5" />
              </button>
              <button className="btn-icon" title="Archive selected">
                <Archive className="w-5 h-5" />
              </button>
              <button className="btn-icon" title="Delete selected">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Expanded filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <SearchFilters />
            </div>
          )}
        </div>
      </div>

      {/* Main content area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Message list */}
        <div className={`lg:col-span-${viewMode === 'list' ? '3' : '2'}`}>
          <MessageList
            messages={mockMessages}
            selectedMessage={selectedMessage}
            onSelect={handleMessageSelect}
            onMarkAsRead={handleMarkAsRead}
            onDelete={handleDelete}
            onArchive={handleArchive}
          />
        </div>

        {/* Message detail (shown when in detail view) */}
        {viewMode === 'detail' && selectedMessage && (
          <div className="lg:col-span-1">
            <MessageDetail
              message={selectedMessage}
              onBack={handleBackToList}
              onMarkAsRead={() => handleMarkAsRead(selectedMessage.id)}
              onDelete={() => handleDelete(selectedMessage.id)}
              onArchive={() => handleArchive(selectedMessage.id)}
            />
          </div>
        )}
      </div>

      {/* Bulk actions footer */}
      <div className="card-glass">
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="select-all"
                  className="w-4 h-4 rounded border-white/20 bg-white/10 checked:bg-electric-violet"
                />
                <label htmlFor="select-all" className="text-sm text-soft-cream/70">
                  Select all
                </label>
              </div>
              <span className="text-sm text-soft-cream/60">
                {mockMessages.length} messages
              </span>
            </div>

            <div className="flex items-center space-x-3">
              <button className="text-sm text-soft-cream/70 hover:text-white transition-colors flex items-center space-x-1">
                <Eye className="w-4 h-4" />
                <span>Mark as read</span>
              </button>
              <button className="text-sm text-soft-cream/70 hover:text-white transition-colors flex items-center space-x-1">
                <Archive className="w-4 h-4" />
                <span>Archive</span>
              </button>
              <button className="text-sm text-error-red hover:text-error-red/80 transition-colors flex items-center space-x-1">
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VoicemailInbox