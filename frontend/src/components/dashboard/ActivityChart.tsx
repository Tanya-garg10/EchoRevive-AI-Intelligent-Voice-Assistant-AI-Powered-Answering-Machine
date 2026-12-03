import React from 'react'
import { TrendingUp } from 'lucide-react'

const ActivityChart: React.FC = () => {
  const data = [
    { day: 'Mon', messages: 18, urgent: 3 },
    { day: 'Tue', messages: 22, urgent: 4 },
    { day: 'Wed', messages: 25, urgent: 5 },
    { day: 'Thu', messages: 20, urgent: 2 },
    { day: 'Fri', messages: 28, urgent: 6 },
    { day: 'Sat', messages: 15, urgent: 1 },
    { day: 'Sun', messages: 12, urgent: 0 },
  ]

  const maxMessages = Math.max(...data.map(d => d.messages))
  const maxUrgent = Math.max(...data.map(d => d.urgent))

  return (
    <div>
      {/* Legend */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-electric-violet to-subtle-cyan" />
            <span className="text-sm text-soft-cream/60">Total Messages</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-halloween-orange to-error-red" />
            <span className="text-sm text-soft-cream/60">Urgent Messages</span>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-sm text-success-green">
          <TrendingUp className="w-4 h-4" />
          <span>+18% this week</span>
        </div>
      </div>

      {/* Chart */}
      <div className="relative">
        {/* Grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="border-t border-white/5" />
          ))}
        </div>

        {/* Bars */}
        <div className="relative h-48 flex items-end justify-between">
          {data.map((item, index) => (
            <div key={item.day} className="flex flex-col items-center flex-1">
              {/* Total messages bar */}
              <div className="relative w-8 group">
                <div 
                  className="w-8 rounded-t-lg bg-gradient-to-t from-electric-violet to-subtle-cyan transition-all duration-300 group-hover:opacity-90"
                  style={{ height: `${(item.messages / maxMessages) * 100}%` }}
                />
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-dark-slate border border-white/10 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <div className="text-xs font-medium text-white">
                    {item.messages} messages
                  </div>
                  <div className="text-xs text-soft-cream/60">
                    {item.urgent} urgent
                  </div>
                </div>
              </div>
              
              {/* Urgent messages bar */}
              {item.urgent > 0 && (
                <div className="relative w-4 mt-1 group">
                  <div 
                    className="w-4 rounded-t-lg bg-gradient-to-t from-halloween-orange to-error-red"
                    style={{ height: `${(item.urgent / maxUrgent) * 50}%` }}
                  />
                </div>
              )}
              
              {/* Day label */}
              <div className="mt-3 text-sm text-soft-cream/60">
                {item.day}
              </div>
            </div>
          ))}
        </div>

        {/* X-axis */}
        <div className="border-t border-white/10 pt-4 mt-2">
          <div className="flex justify-between text-xs text-soft-cream/40">
            <span>Start of Week</span>
            <span>Today</span>
          </div>
        </div>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="text-center p-3 rounded-lg bg-white/5">
          <div className="text-2xl font-bold text-gradient-primary">142</div>
          <div className="text-xs text-soft-cream/60">Total This Week</div>
        </div>
        <div className="text-center p-3 rounded-lg bg-white/5">
          <div className="text-2xl font-bold text-gradient-accent">21</div>
          <div className="text-xs text-soft-cream/60">Urgent Messages</div>
        </div>
        <div className="text-center p-3 rounded-lg bg-white/5">
          <div className="text-2xl font-bold text-subtle-cyan">20.3</div>
          <div className="text-xs text-soft-cream/60">Avg Per Day</div>
        </div>
      </div>
    </div>
  )
}

export default ActivityChart