import React from 'react';
import {
  MessageSquare,
  AlertCircle,
  Brain,
  CheckCircle,
  TrendingUp,
  Activity,
  Clock,
  Zap,
} from 'lucide-react';
import RetroAnsweringMachine from '../components/dashboard/RetroAnsweringMachine';
import RecentMessages from '../components/dashboard/RecentMessages';
import PriorityDistribution from '../components/dashboard/PriorityDistribution';
import AgentStatus from '../components/dashboard/AgentStatus';
import UpcomingTasks from '../components/dashboard/UpcomingTasks';
import AIInsights from '../components/dashboard/AIInsights';

const Overview: React.FC = () => {
  const stats = [
    {
      icon: MessageSquare,
      label: 'Total Messages',
      value: '247',
      change: '+12%',
      trend: 'up',
      color: 'var(--color-neon-violet)',
    },
    {
      icon: AlertCircle,
      label: 'Urgent Messages',
      value: '8',
      change: '+3',
      trend: 'up',
      color: 'var(--color-error)',
    },
    {
      icon: Brain,
      label: 'AI Processed',
      value: '234',
      change: '94.7%',
      trend: 'up',
      color: 'var(--color-electric-orange)',
    },
    {
      icon: CheckCircle,
      label: 'Pending Tasks',
      value: '15',
      change: '-5',
      trend: 'down',
      color: 'var(--color-success)',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-4xl font-bold mb-2"
            style={{ color: 'var(--color-warm-ivory)' }}
          >
            Welcome back, Demo User 👋
          </h1>
          <p style={{ color: 'var(--color-cool-gray)' }}>
            Here's what's happening with your voice intelligence today
          </p>
        </div>
        
        {/* System health indicator */}
        <div
          className="flex items-center gap-3 px-6 py-3 rounded-xl"
          style={{
            background: 'var(--glass-bg)',
            border: '1px solid var(--glass-border)',
          }}
        >
          <Activity
            className="w-5 h-5 animate-pulse"
            style={{ color: 'var(--color-success)' }}
          />
          <div>
            <div className="text-sm font-semibold" style={{ color: 'var(--color-warm-ivory)' }}>
              All Systems Active
            </div>
            <div className="text-xs" style={{ color: 'var(--color-cool-gray)' }}>
              6 AI agents online
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="card card-hover cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{
                  background: `${stat.color}20`,
                }}
              >
                <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
              </div>
              <div
                className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                  stat.trend === 'up' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                }`}
              >
                <TrendingUp className={`w-3 h-3 ${stat.trend === 'down' ? 'rotate-180' : ''}`} />
                {stat.change}
              </div>
            </div>
            <div className="text-3xl font-bold mb-1" style={{ color: 'var(--color-warm-ivory)' }}>
              {stat.value}
            </div>
            <div className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Retro answering machine */}
        <div className="lg:col-span-1">
          <RetroAnsweringMachine />
        </div>

        {/* Recent messages */}
        <div className="lg:col-span-2">
          <RecentMessages />
        </div>
      </div>

      {/* Secondary grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Priority distribution */}
        <PriorityDistribution />

        {/* Agent status */}
        <AgentStatus />
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming tasks */}
        <UpcomingTasks />

        {/* AI Insights */}
        <AIInsights />
      </div>

      {/* Live activity feed */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <Zap className="w-5 h-5" style={{ color: 'var(--color-electric-orange)' }} />
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-warm-ivory)' }}>
            Live Activity
          </h2>
        </div>
        <div className="space-y-3">
          {[
            {
              time: '2m ago',
              message: 'AI processed new message from John Smith',
              type: 'processing',
            },
            {
              time: '5m ago',
              message: 'Task "Send proposal" marked as complete',
              type: 'task',
            },
            {
              time: '12m ago',
              message: 'High priority message detected',
              type: 'alert',
            },
            {
              time: '18m ago',
              message: 'Response generated for Sarah Johnson',
              type: 'response',
            },
          ].map((activity, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-3 rounded-lg transition-all duration-200 hover:bg-opacity-50"
              style={{ background: 'var(--glass-bg)' }}
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  activity.type === 'alert' ? 'animate-pulse' : ''
                }`}
                style={{
                  background:
                    activity.type === 'alert'
                      ? 'var(--color-error)'
                      : activity.type === 'task'
                      ? 'var(--color-success)'
                      : 'var(--color-info)',
                }}
              />
              <Clock className="w-4 h-4" style={{ color: 'var(--color-cool-gray)' }} />
              <span className="text-sm" style={{ color: 'var(--color-cool-gray)' }}>
                {activity.time}
              </span>
              <span className="text-sm flex-1" style={{ color: 'var(--color-warm-ivory)' }}>
                {activity.message}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Overview;
