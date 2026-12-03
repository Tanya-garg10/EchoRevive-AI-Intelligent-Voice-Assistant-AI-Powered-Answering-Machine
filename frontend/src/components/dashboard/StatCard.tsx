import React from 'react'
import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: number | string
  icon: LucideIcon
  color: string
  trend: string
  description: string
  alert?: boolean
  isLoading?: boolean
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  color,
  trend,
  description,
  alert = false,
  isLoading = false,
}) => {
  const isPositive = trend.startsWith('+')
  const isNegative = trend.startsWith('-')

  if (isLoading) {
    return (
      <div className="card-glass animate-pulse">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="h-6 bg-white/10 rounded w-24"></div>
            <div className="h-10 w-10 rounded-full bg-white/10"></div>
          </div>
          <div className="h-8 bg-white/10 rounded w-16 mb-2"></div>
          <div className="h-4 bg-white/10 rounded w-32"></div>
        </div>
      </div>
    )
  }

  return (
    <div className={`card-interactive relative overflow-hidden ${alert ? 'border-2 border-halloween-orange/30' : ''}`}>
      {/* Background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-5`} />
      
      {/* Alert indicator */}
      {alert && (
        <div className="absolute top-3 right-3">
          <div className="w-3 h-3 rounded-full bg-halloween-orange animate-pulse" />
        </div>
      )}

      <div className="relative p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-soft-cream/90">{title}</h3>
          <div className={`p-2 rounded-full bg-gradient-to-br ${color} shadow-lg`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>

        <div className="mb-2">
          <div className="text-3xl font-bold text-gradient-primary mb-1">
            {value}
          </div>
          <div className={`text-sm font-medium ${
            isPositive ? 'text-success-green' : 
            isNegative ? 'text-error-red' : 
            'text-soft-cream/60'
          }`}>
            {trend} {isPositive ? 'increase' : isNegative ? 'decrease' : ''}
          </div>
        </div>

        <p className="text-sm text-soft-cream/60">
          {description}
        </p>

        {/* Trend line */}
        <div className="mt-4 h-1 bg-white/10 rounded-full overflow-hidden">
          <div 
            className={`h-full ${
              isPositive ? 'bg-success-green' : 
              isNegative ? 'bg-error-red' : 
              'bg-soft-cream/30'
            }`}
            style={{ 
              width: `${Math.min(Math.abs(parseInt(trend.replace(/[+-]/g, '')) || 0) * 10, 100)}%` 
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default StatCard