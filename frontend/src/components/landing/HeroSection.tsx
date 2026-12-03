import React from 'react'
import { Phone, Sparkles, Zap, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const HeroSection: React.FC = () => {
  const { enterDemoMode } = useAuth()

  return (
    <section className="relative overflow-hidden py-16 md:py-24">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-midnight-purple/50 to-electric-violet/20" />
      <div className="absolute top-0 left-1/4 w-72 h-72 bg-gradient-accent rounded-full filter blur-3xl opacity-20 animate-pulse-slow" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-subtle-cyan rounded-full filter blur-3xl opacity-10 animate-pulse-slow" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Retro telephone icon */}
          <div className="inline-flex items-center justify-center p-4 mb-8 rounded-full glass-effect">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-accent flex items-center justify-center animate-pulse">
                <Phone className="w-10 h-10 text-white" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-subtle-cyan flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-midnight-purple" />
              </div>
            </div>
          </div>

          {/* Main headline */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
            <span className="text-gradient-primary">Your Old Answering Machine</span>
            <br />
            <span className="text-gradient-accent">Just Got Smarter.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-soft-cream/80 mb-8 max-w-3xl mx-auto">
            Transform voice messages into actionable intelligence with EchoRevive AI.
            The future of voicemail is here—retro-futuristic design meets modern AI power.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button
              onClick={enterDemoMode}
              className="btn-primary text-lg px-8 py-4 flex items-center justify-center space-x-2 group"
            >
              <span>Experience EchoRevive Free</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <Link
              to="/register"
              className="btn-secondary text-lg px-8 py-4 flex items-center justify-center space-x-2"
            >
              <span>Create Account</span>
              <Zap className="w-5 h-5" />
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient-primary">95%</div>
              <div className="text-soft-cream/60 text-sm">Transcription Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient-accent">80%</div>
              <div className="text-soft-cream/60 text-sm">Time Saved</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient-primary">6</div>
              <div className="text-soft-cream/60 text-sm">AI Agents</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient-accent">24/7</div>
              <div className="text-soft-cream/60 text-sm">AI Processing</div>
            </div>
          </div>
        </div>

        {/* Retro telephone illustration */}
        <div className="mt-16 relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-64 h-64 rounded-full border-4 border-electric-violet/30 animate-spin-slow" />
            <div className="absolute w-48 h-48 rounded-full border-4 border-halloween-orange/30 animate-spin-slow" style={{ animationDirection: 'reverse' }} />
          </div>
          
          <div className="relative z-10 flex justify-center">
            <div className="glass-effect rounded-3xl p-8 max-w-4xl w-full">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-accent flex items-center justify-center mx-auto mb-4">
                    <Phone className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Voice Message</h3>
                  <p className="text-soft-cream/60 text-sm">Record or upload audio</p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">AI Processing</h3>
                  <p className="text-soft-cream/60 text-sm">6 specialized agents analyze</p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-accent flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Actionable Intelligence</h3>
                  <p className="text-soft-cream/60 text-sm">Tasks, insights, responses</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection