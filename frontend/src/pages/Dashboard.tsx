import React, { useState, useEffect } from 'react'
import { 
  MessageSquare, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  Activity,
  Sparkles,
  Brain,
  Zap,
  Users,
  Calendar,
  BarChart3,
  Mic
} from 'lucide-react'
import StatCard from '../components/dashboard/StatCard'
import ActivityChart from '../components/dashboard/ActivityChart'
import RecentMessages from '../components/dashboard/RecentMessages'
import AIInsights from '../components/dashboard/AIInsights'
import ResurrectionScore from '../components/dashboard/ResurrectionScore'
import { DashboardStats } from '../types/dashboard'
import api from '../services/api'

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalMessages: 0,
    unreadMessages: 0,
    urgentMessages: 0,
    tasksExtracted: 0,
    averageProcessingTime: 0,
    aiConfidence: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardStats = async () => {
      setIsLoading(true)
      try {
        const s = await api.dashboardStats()
        setStats({
          totalMessages: s.total_messages,
          unreadMessages: s.unread_messages,
          urgentMessages: s.critical_priority + s.high_priority,
          tasksExtracted: s.tasks_pending + s.tasks_done,
          averageProcessingTime: 0,
          aiConfidence: s.avg_confidence,
        })
      } catch {
        // Backend unreachable — leave zeroed stats
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardStats()
  }, [])

  const statCards = [
    {
      title: 'Total Messages',
      value: stats.totalMessages,
      icon: MessageSquare,
      color: 'from-electric-violet to-subtle-cyan',
      trend: '+12%',
      description: 'All time voicemails',
    },
    {
      title: 'Unread Messages',
      value: stats.unreadMessages,
      icon: Clock,
      color: 'from-halloween-orange to-warning-amber',
      trend: '-3',
      description: 'Require attention',
      alert: stats.unreadMessages > 0,
    },
    {
      title: 'Urgent Messages',
      value: stats.urgentMessages,
      icon: AlertTriangle,
      color: 'from-error-red to-halloween-orange',
      trend: '+1',
      description: 'High priority',
      alert: stats.urgentMessages > 0,
    },
    {
      title: 'Tasks Extracted',
      value: stats.tasksExtracted,
      icon: CheckCircle,
      color: 'from-success-green to-subtle-cyan',
      trend: '+8',
      description: 'By AI agents',
    },
    {
      title: 'Avg Processing Time',
      value: `${stats.averageProcessingTime}s`,
      icon: TrendingUp,
      color: 'from-subtle-cyan to-electric-violet',
      trend: '-2.3s',
      description: 'Per message',
    },
    {
      title: 'AI Confidence',
      value: `${stats.aiConfidence}%`,
      icon: Brain,
      color: 'from-electric-violet to-halloween-orange',
      trend: '+1.2%',
      description: 'Average accuracy',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <div className="card-glass">
        <div className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2 text-gradient-primary">
                Welcome back! 👋
              </h1>
              <p className="text-soft-cream/70">
                Your AI-powered voicemail assistant is ready. Here's what's happening with your messages.
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex items-center space-x-2">
              <div className="px-4 py-2 rounded-full bg-gradient-accent text-white text-sm font-medium">
                AI Processing Active
              </div>
              <div className="w-3 h-3 rounded-full bg-success-green animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <StatCard key={index} {...stat} isLoading={isLoading} />
        ))}
      </div>

      {/* Charts and Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Chart */}
        <div className="lg:col-span-2">
          <div className="card-glass h-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold mb-1 text-gradient-primary">
                    Message Activity
                  </h2>
                  <p className="text-sm text-soft-cream/60">
                    Last 7 days of voicemail activity
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-subtle-cyan" />
                  <span className="text-sm text-soft-cream/60">Real-time</span>
                </div>
              </div>
              <ActivityChart />
            </div>
          </div>
        </div>

        {/* AI Insights */}
        <div>
          <div className="card-glass h-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold mb-1 text-gradient-primary">
                    AI Insights
                  </h2>
                  <p className="text-sm text-soft-cream/60">
                    Recent intelligence
                  </p>
                </div>
                <Sparkles className="w-5 h-5 text-subtle-cyan" />
              </div>
              <AIInsights />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Messages and Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Messages */}
        <div className="lg:col-span-2">
          <div className="card-glass h-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold mb-1 text-gradient-primary">
                    Recent Messages
                  </h2>
                  <p className="text-sm text-soft-cream/60">
                    Latest voicemails requiring attention
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5 text-subtle-cyan" />
                  <span className="text-sm text-soft-cream/60">
                    {stats.unreadMessages} unread
                  </span>
                </div>
              </div>
              <RecentMessages />
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div>
          <div className="card-glass h-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold mb-1 text-gradient-primary">
                    Performance
                  </h2>
                  <p className="text-sm text-soft-cream/60">
                    System metrics
                  </p>
                </div>
                <BarChart3 className="w-5 h-5 text-subtle-cyan" />
              </div>
              
              <div className="space-y-4">
                {/* Resurrection Score */}
                <ResurrectionScore score={87} />
                
                {/* Processing Speed */}
                <div className="p-4 rounded-lg bg-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Zap className="w-4 h-4 text-halloween-orange" />
                      <span className="text-sm font-medium">Processing Speed</span>
                    </div>
                    <span className="text-sm font-bold text-success-green">
                      {stats.averageProcessingTime}s avg
                    </span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-halloween-orange to-success-green"
                      style={{ width: '85%' }}
                    />
                  </div>
                </div>

                {/* Agent Activity */}
                <div className="p-4 rounded-lg bg-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-electric-violet" />
                      <span className="text-sm font-medium">AI Agents Active</span>
                    </div>
                    <span className="text-sm font-bold text-subtle-cyan">6/6</span>
                  </div>
                  <div className="flex space-x-1">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className="flex-1 h-2 rounded-full bg-gradient-to-b from-electric-violet to-subtle-cyan animate-pulse"
                        style={{ animationDelay: `${i * 0.2}s` }}
                      />
                    ))}
                  </div>
                </div>

                {/* Peak Hours */}
                <div className="p-4 rounded-lg bg-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-success-green" />
                      <span className="text-sm font-medium">Peak Hours</span>
                    </div>
                    <span className="text-sm font-bold text-soft-cream/60">2-4 PM</span>
                  </div>
                  <div className="text-xs text-soft-cream/60">
                    Most messages received during business hours
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card-glass">
        <div className="p-6">
          <h2 className="text-xl font-bold mb-4 text-gradient-primary">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="flex items-center justify-center space-x-2 px-6 py-4 rounded-lg bg-gradient-primary text-white hover:scale-[1.02] transition-transform">
              <Mic className="w-5 h-5" />
              <span>Record New Message</span>
            </button>
            <button className="flex items-center justify-center space-x-2 px-6 py-4 rounded-lg bg-gradient-accent text-white hover:scale-[1.02] transition-transform">
              <Brain className="w-5 h-5" />
              <span>Process Pending</span>
            </button>
            <button className="flex items-center justify-center space-x-2 px-6 py-4 rounded-lg glass-effect text-white hover:scale-[1.02] transition-transform">
              <BarChart3 className="w-5 h-5" />
              <span>View Analytics</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard