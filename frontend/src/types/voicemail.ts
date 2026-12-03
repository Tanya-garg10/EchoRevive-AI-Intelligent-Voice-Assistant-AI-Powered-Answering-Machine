export interface VoicemailMessage {
  id: string
  senderName: string
  senderPhone: string
  timestamp: Date
  duration: number // in seconds
  priority: 'urgent' | 'high' | 'normal' | 'low'
  status: 'read' | 'unread' | 'archived' | 'deleted'
  transcription: string
  summary: string
  aiAnalysis: AIAnalysis
  audioUrl: string
  tags?: string[]
  notes?: string
  createdAt?: Date
  updatedAt?: Date
}

export interface AIAnalysis {
  confidence: number
  intent: string
  entities: string[]
  tasks: string[]
  sentiment: 'positive' | 'negative' | 'neutral' | 'urgent'
  categories?: string[]
  dates?: Date[]
  phoneNumbers?: string[]
  names?: string[]
}

export interface FilterOptions {
  priority?: ('urgent' | 'high' | 'normal' | 'low')[]
  status?: ('read' | 'unread' | 'archived')[]
  dateRange?: {
    start: Date
    end: Date
  }
  searchQuery?: string
  tags?: string[]
  hasTasks?: boolean
  hasFollowUp?: boolean
}

export interface MessageAction {
  type: 'mark_read' | 'mark_unread' | 'archive' | 'delete' | 'add_tag' | 'add_note'
  messageId: string
  data?: any
  timestamp: Date
}

export interface Tag {
  id: string
  name: string
  color: string
  count: number
}

export interface InboxStats {
  total: number
  unread: number
  urgent: number
  today: number
  withTasks: number
  archived: number
}

export interface PlaybackState {
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  playbackRate: number
}

export interface SearchResult {
  messages: VoicemailMessage[]
  total: number
  page: number
  totalPages: number
}