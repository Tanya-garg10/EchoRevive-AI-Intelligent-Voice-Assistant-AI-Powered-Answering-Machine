import React from 'react'
import { LucideIcon } from 'lucide-react'

interface FeatureCardProps {
  icon: LucideIcon
  title: string
  description: string
  color: string
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon: Icon, title, description, color }) => {
  return (
    <div className="card-glass hover:scale-[1.02] transition-all duration-300 group">
      <div className="relative overflow-hidden rounded-card">
        {/* Background gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-10 group-hover:opacity-20 transition-opacity duration-300`} />
        
        {/* Icon */}
        <div className={`relative mb-6 inline-flex p-4 rounded-full bg-gradient-to-br ${color} shadow-lg`}>
          <Icon className="w-8 h-8 text-white" />
        </div>
        
        {/* Content */}
        <div className="relative">
          <h3 className="text-xl font-semibold mb-3 text-gradient-primary group-hover:text-gradient-accent transition-all duration-300">
            {title}
          </h3>
          <p className="text-soft-cream/70 leading-relaxed">
            {description}
          </p>
        </div>
        
        {/* Retro telephone pattern overlay */}
        <div className="absolute bottom-0 right-0 opacity-5 group-hover:opacity-10 transition-opacity duration-300">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M10.5 1H15C17.7614 1 20 3.23858 20 6V18C20 20.7614 17.7614 23 15 23H10.5C8.01472 23 6 20.9853 6 18.5V5.5C6 3.01472 8.01472 1 10.5 1Z" />
            <path d="M13 5H12" />
            <path d="M13 8H12" />
            <path d="M13 11H12" />
            <circle cx="15" cy="19" r="1" />
            <circle cx="10" cy="19" r="1" />
          </svg>
        </div>
      </div>
    </div>
  )
}

export default FeatureCard