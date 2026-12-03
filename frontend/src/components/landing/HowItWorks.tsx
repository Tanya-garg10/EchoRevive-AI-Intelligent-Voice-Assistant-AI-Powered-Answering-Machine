import React from 'react'
import { Mic, FileText, Brain, Filter, ListChecks, MessageSquare, ArrowRight } from 'lucide-react'

const HowItWorks: React.FC = () => {
  const steps = [
    {
      icon: Mic,
      title: 'Record or Upload',
      description: 'Use our recording studio or upload existing audio files',
      color: 'from-halloween-orange to-electric-violet',
    },
    {
      icon: FileText,
      title: 'AI Transcription',
      description: 'Accurate speech-to-text conversion with confidence scoring',
      color: 'from-electric-violet to-subtle-cyan',
    },
    {
      icon: Brain,
      title: 'Intent Detection',
      description: 'Six AI agents identify purpose, priority, and context',
      color: 'from-subtle-cyan to-halloween-orange',
    },
    {
      icon: Filter,
      title: 'Priority Classification',
      description: 'Messages categorized by urgency and importance',
      color: 'from-halloween-orange to-electric-violet',
    },
    {
      icon: ListChecks,
      title: 'Action Extraction',
      description: 'Tasks, dates, names, and commitments automatically identified',
      color: 'from-electric-violet to-subtle-cyan',
    },
    {
      icon: MessageSquare,
      title: 'Smart Reply Generation',
      description: 'Contextual responses with tone selection and voice synthesis',
      color: 'from-subtle-cyan to-halloween-orange',
    },
  ]

  return (
    <section className="py-16 bg-gradient-to-b from-midnight-purple/50 to-dark-slate">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gradient-primary">
            How EchoRevive Works
          </h2>
          <p className="text-xl text-soft-cream/80 max-w-3xl mx-auto">
            Our multi-agent AI pipeline transforms raw audio into actionable intelligence
            through six specialized processing stages.
          </p>
        </div>

        {/* Timeline visualization */}
        <div className="relative">
          {/* Connection line */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-halloween-orange/20 via-electric-violet/20 to-subtle-cyan/20 hidden md:block" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                {/* Step number */}
                <div className="absolute -top-2 -left-2 w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold text-sm z-10">
                  {index + 1}
                </div>
                
                {/* Step card */}
                <div className="card-interactive relative overflow-hidden group">
                  {/* Background effect */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-5 group-hover:opacity-10 transition-opacity duration-300`} />
                  
                  <div className="relative p-6">
                    {/* Icon */}
                    <div className={`mb-4 inline-flex p-3 rounded-full bg-gradient-to-br ${step.color} shadow-lg`}>
                      <step.icon className="w-6 h-6 text-white" />
                    </div>
                    
                    {/* Content */}
                    <h3 className="text-xl font-semibold mb-2 text-gradient-primary">
                      {step.title}
                    </h3>
                    <p className="text-soft-cream/70 mb-4">
                      {step.description}
                    </p>
                    
                    {/* Animated arrow for connection */}
                    {index < steps.length - 1 && (
                      <div className="hidden md:block absolute -right-4 top-1/2 transform -translate-y-1/2">
                        <ArrowRight className="w-6 h-6 text-electric-violet opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Echo Intelligence Timeline Preview */}
        <div className="mt-16 card-glass max-w-4xl mx-auto">
          <div className="p-6">
            <h3 className="text-2xl font-bold mb-6 text-center text-gradient-primary">
              Echo Intelligence Timeline Preview
            </h3>
            
            <div className="relative">
              {/* Timeline visualization */}
              <div className="flex items-center justify-between mb-8">
                {['🎤', '📝', '🧠', '⚡', '✅', '💬'].map((emoji, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full glass-effect flex items-center justify-center text-2xl mb-2">
                      {emoji}
                    </div>
                    <div className="text-xs text-soft-cream/60 text-center">
                      {index === 0 && 'Audio'}
                      {index === 1 && 'Transcription'}
                      {index === 2 && 'Intent'}
                      {index === 3 && 'Priority'}
                      {index === 4 && 'Actions'}
                      {index === 5 && 'Response'}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Connection lines */}
              <div className="absolute top-6 left-12 right-12 h-0.5 bg-gradient-to-r from-halloween-orange/30 via-electric-violet/30 to-subtle-cyan/30" />
              
              {/* Processing animation */}
              <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-halloween-orange via-electric-violet to-subtle-cyan animate-shimmer" 
                     style={{ width: '85%' }} />
              </div>
              
              <div className="mt-4 text-center text-soft-cream/60 text-sm">
                Real-time processing visualization showing AI agent execution
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HowItWorks