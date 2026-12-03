import React from 'react'
import { Brain, Zap, Target, TrendingUp, Clock, CheckCircle } from 'lucide-react'

const AIInsights: React.FC = () => {
  const insights = [
    {
      icon: Brain,
      title: 'Intent Detection',
      value: '94% accuracy',
      trend: '+2.1%',
      color: 'from-electric-violet to-subtle-cyan',
      description: 'Most common: Callback requests',
    },
    {
      icon: Zap,
      title: 'Processing Speed',
      value: '12.5s avg',
      trend: '-1.8s',
      color: 'from-halloween-orange to-success-green',
      description: 'Faster than last week',
    },
    {
      icon: Target,
      title: 'Entity Extraction',
      value: '89% complete',
      trend: '+3.4%',
      color: 'from-subtle-cyan to-electric-violet',
      description: 'Names, dates, phone numbers',
    },
    {
      icon: TrendingUp,
      title: 'Task Identification',
      value: '91% relevant',
      trend: '+4.2%',
      color: 'from-success-green to-halloween-orange',
      description: '67 tasks extracted this week',
    },
  ]

  const recentActivities = [
    {
      time: '2 min ago',
      activity: 'Processed urgent message from John',
      priority: 'high',
    },
    {
      time: '15 min ago',
      activity: 'Extracted 3 tasks from sales call',
      priority: 'normal',
    },
    {
      time: '1 hour ago',
      activity: 'Generated smart reply for appointment',
      priority: 'normal',
    },
    {
      time: '3 hours ago',
      activity: 'Completed weekly conversation analysis',
      priority: 'low',
    },
  ]

  return (
    <div className="space-y-6">
      {/* AI Agent Status */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-soft-cream/90">AI Agent Status</h3>
        <div className="grid grid-cols-2 gap-3">
          {insights.map((insight, index) => {
            const Icon = insight.icon
            return (
              <div key={index} className="p-3 rounded-lg bg-white/5">
                <div className="flex items-center space-x-2 mb-2">
                  <div className={`p-1.5 rounded-full bg-gradient-to-br ${insight.color}`}>
                    <Icon className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-xs font-medium">{insight.title}</span>
                </div>
                <div className="text-lg font-bold text-gradient-primary mb-1">
                  {insight.value}
                </div>
                <div className="text-xs text-soft-cream/60">
                  {insight.description}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent Activities */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-soft-cream/90">Recent Activities</h3>
        <div className="space-y-3">
          {recentActivities.map((activity, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 rounded-lg bg-white/5">
              <div className={`w-2 h-2 rounded-full mt-1.5 ${
                activity.priority === 'high' ? 'bg-error-red' :
                activity.priority === 'normal' ? 'bg-warning-amber' :
                'bg-success-green'
              }`} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-soft-cream/90">
                  {activity.activity}
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  <Clock className="w-3 h-3 text-soft-cream/40" />
                  <span className="text-xs text-soft-cream/60">{activity.time}</span>
                </div>
              </div>
              <CheckCircle className="w-4 h-4 text-success-green flex-shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Agent Performance */}
      <div className="p-4 rounded-lg bg-gradient-to-br from-electric-violet/10 to-subtle-cyan/10 border border-electric-violet/20">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <Brain className="w-4 h-4 text-subtle-cyan" />
            <span className="text-sm font-semibold">Agent Performance</span>
          </div>
          <span className="text-xs text-success-green">Optimal</span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-soft-cream/60">Transcription Agent</span>
            <span className="font-medium">95%</span>
          </div>
          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-electric-violet to-subtle-cyan w-[95%]" />
          </div>
          
          <div className="flex items-center justify-between text-xs">
            <span className="text-soft-cream/60">Intent Detection</span>
            <span className="font-medium">94%</span>
          </div>
          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-halloween-orange to-electric-violet w-[94%]" />
          </div>
          
          <div className="flex items-center justify-between text-xs">
            <span className="text-soft-cream/60">Priority Classification</span>
            <span className="font-medium">92%</span>
          </div>
          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-success-green to-subtle-cyan w-[92%]" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default AIInsights