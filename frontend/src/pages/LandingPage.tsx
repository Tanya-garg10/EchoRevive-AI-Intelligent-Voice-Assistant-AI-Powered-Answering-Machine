import React from 'react'
import { ArrowRight, Phone, Brain, Zap, CheckCircle, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import HeroSection from '../components/landing/HeroSection'
import FeatureCard from '../components/landing/FeatureCard'
import HowItWorks from '../components/landing/HowItWorks'
import DemoPreview from '../components/landing/DemoPreview'

const LandingPage: React.FC = () => {
  const { enterDemoMode } = useAuth()

  const features = [
    {
      icon: Phone,
      title: 'Smart Voicemail',
      description: 'Transform voice messages into actionable intelligence with AI-powered analysis.',
      color: 'from-electric-violet to-halloween-orange',
    },
    {
      icon: Brain,
      title: 'Multi-Agent Intelligence',
      description: 'Six specialized AI agents working together to understand and process your messages.',
      color: 'from-halloween-orange to-subtle-cyan',
    },
    {
      icon: Zap,
      title: 'Action Extraction',
      description: 'Automatically identify tasks, dates, and follow-ups from every conversation.',
      color: 'from-subtle-cyan to-electric-violet',
    },
    {
      icon: CheckCircle,
      title: 'Smart Replies',
      description: 'Generate contextual responses and convert them to speech with tone selection.',
      color: 'from-electric-violet to-halloween-orange',
    },
    {
      icon: Sparkles,
      title: 'Conversation Memory',
      description: 'Searchable history with timeline visualization and recurring topic detection.',
      color: 'from-halloween-orange to-subtle-cyan',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-dark-slate to-midnight-purple">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-gradient-accent flex items-center justify-center">
              <Phone className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gradient-primary">EchoRevive</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link to="/login" className="text-soft-cream hover:text-subtle-cyan transition-colors">
              Sign In
            </Link>
            <button
              onClick={enterDemoMode}
              className="btn-primary flex items-center space-x-2"
            >
              <span>Try Demo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <HeroSection />

      {/* How It Works */}
      <HowItWorks />

      {/* Features Grid */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gradient-primary">
            Core AI Capabilities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <FeatureCard key={index} {...feature} />
            ))}
          </div>
        </div>
      </section>

      {/* Demo Preview */}
      <DemoPreview />

      {/* CTA Section */}
      <section className="py-16">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gradient-primary">
            Ready to Transform Your Voicemail?
          </h2>
          <p className="text-xl text-soft-cream/80 mb-8 max-w-2xl mx-auto">
            Join the revolution of AI-powered voice message intelligence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={enterDemoMode}
              className="btn-primary text-lg px-8 py-4 flex items-center justify-center space-x-2"
            >
              <span>Experience EchoRevive Free</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <Link
              to="/register"
              className="btn-secondary text-lg px-8 py-4 flex items-center justify-center space-x-2"
            >
              <span>Create Account</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-midnight-purple border-t border-white/10 py-8">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 rounded-full bg-gradient-accent flex items-center justify-center">
                <Phone className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-gradient-primary">EchoRevive</span>
            </div>
            
            <div className="text-soft-cream/60 text-center md:text-right">
              <p>© 2026 EchoRevive AI. Kiroween 2026 Hackathon Submission.</p>
              <p className="mt-2">Reviving the Classic Answering Machine with AI-Powered Intelligence.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage