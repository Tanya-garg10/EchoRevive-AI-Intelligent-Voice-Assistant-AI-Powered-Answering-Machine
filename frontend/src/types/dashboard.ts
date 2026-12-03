export interface DashboardStats {
  totalMessages: number
  unreadMessages: number
  urgentMessages: number
  tasksExtracted: number
  averageProcessingTime: number
  aiConfidence: number
}

export interface ActivityData {
  day: string
  messages: number
  urgent: number
}

export interface AIInsight {
  title: string
  value: string
  trend: string
  description: string
  color: string
}

export interface RecentMessage {
  id: number
  sender: string
  phone: string
  time: string
  duration: string
  priority: 'urgent' | 'high' | 'normal' | 'low'
  transcription: string
  status: 'read' | 'unread'
  aiConfidence: number
}

export interface ComponentScore {
  name: string
  score: number
  weight: number
}

export interface ResurrectionScoreData {
  overall: number
  components: ComponentScore[]
  weeklyTrend: number
  averageScore: number
}

export interface ChartDataPoint {
  x: string | number | Date
  y: number
}

export interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    color: string
  }[]
}