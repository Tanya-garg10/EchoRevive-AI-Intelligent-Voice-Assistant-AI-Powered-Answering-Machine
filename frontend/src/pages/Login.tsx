import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn, Mail, Lock, Eye, EyeOff, Phone } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const Login: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { login, enterDemoMode } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      await login(email, password)
      navigate('/app')
    } catch (err) {
      setError('Invalid credentials. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDemoLogin = () => {
    enterDemoMode()
    navigate('/app')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-slate to-midnight-purple flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-accent rounded-full filter blur-3xl opacity-10 animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-subtle-cyan rounded-full filter blur-3xl opacity-10 animate-pulse-slow" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 rounded-full glass-effect mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-accent flex items-center justify-center">
              <Phone className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gradient-primary mb-2">Welcome Back</h1>
          <p className="text-soft-cream/60">Sign in to your EchoRevive account</p>
        </div>

        {/* Demo mode card */}
        <div className="card-glass mb-6">
          <div className="p-4 text-center">
            <p className="text-soft-cream/80 mb-3">Want to try without an account?</p>
            <button
              onClick={handleDemoLogin}
              className="btn-secondary w-full py-3 flex items-center justify-center space-x-2"
            >
              <LogIn className="w-5 h-5" />
              <span>Enter Demo Mode</span>
            </button>
          </div>
        </div>

        {/* Login form */}
        <div className="card-glass">
          <form onSubmit={handleSubmit} className="p-6">
            {error && (
              <div className="mb-4 p-3 bg-error-red/10 border border-error-red/20 rounded-lg text-error-red text-sm">
                {error}
              </div>
            )}

            {/* Email field */}
            <div className="mb-4">
              <label className="block text-soft-cream/70 text-sm mb-2" htmlFor="email">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-soft-cream/40" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10 w-full"
                  placeholder="you@example.com"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password field */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-soft-cream/70 text-sm" htmlFor="password">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-subtle-cyan hover:text-electric-violet transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-soft-cream/40" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10 w-full"
                  placeholder="••••••••"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-soft-cream/40 hover:text-soft-cream/70"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3 flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>Sign In</span>
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative flex items-center my-6">
              <div className="flex-grow border-t border-white/20"></div>
              <span className="flex-shrink mx-4 text-soft-cream/40 text-sm">or</span>
              <div className="flex-grow border-t border-white/20"></div>
            </div>

            {/* Register link */}
            <div className="text-center">
              <p className="text-soft-cream/60">
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className="text-subtle-cyan hover:text-electric-violet transition-colors font-semibold"
                >
                  Create one now
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Terms */}
        <div className="text-center mt-6">
          <p className="text-xs text-soft-cream/40">
            By signing in, you agree to our{' '}
            <a href="#" className="hover:text-soft-cream/60 transition-colors">Terms of Service</a>{' '}
            and{' '}
            <a href="#" className="hover:text-soft-cream/60 transition-colors">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login