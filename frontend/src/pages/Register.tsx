import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus, Mail, Lock, User, Eye, EyeOff, Phone, Check } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [passwordStrength, setPasswordStrength] = useState(0)
  
  const { register } = useAuth()
  const navigate = useNavigate()

  const calculatePasswordStrength = (password: string) => {
    let strength = 0
    if (password.length >= 8) strength += 1
    if (/[A-Z]/.test(password)) strength += 1
    if (/[a-z]/.test(password)) strength += 1
    if (/[0-9]/.test(password)) strength += 1
    if (/[^A-Za-z0-9]/.test(password)) strength += 1
    return strength
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value))
    }
    
    if (error) setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (passwordStrength < 3) {
      setError('Password is too weak. Please use a stronger password.')
      return
    }

    setIsLoading(true)

    try {
      await register(formData.email, formData.password, formData.name)
      navigate('/app')
    } catch (err) {
      setError('Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const getPasswordStrengthColor = (strength: number) => {
    if (strength <= 2) return 'bg-error-red'
    if (strength === 3) return 'bg-warning-amber'
    return 'bg-success-green'
  }

  const getPasswordStrengthText = (strength: number) => {
    if (strength <= 1) return 'Very Weak'
    if (strength === 2) return 'Weak'
    if (strength === 3) return 'Good'
    if (strength === 4) return 'Strong'
    return 'Very Strong'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-slate to-midnight-purple flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-accent rounded-full filter blur-3xl opacity-10 animate-pulse-slow" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-subtle-cyan rounded-full filter blur-3xl opacity-10 animate-pulse-slow" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 rounded-full glass-effect mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-accent flex items-center justify-center">
              <Phone className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gradient-primary mb-2">Join EchoRevive</h1>
          <p className="text-soft-cream/60">Create your account to get started</p>
        </div>

        {/* Registration form */}
        <div className="card-glass">
          <form onSubmit={handleSubmit} className="p-6">
            {error && (
              <div className="mb-4 p-3 bg-error-red/10 border border-error-red/20 rounded-lg text-error-red text-sm">
                {error}
              </div>
            )}

            {/* Name field */}
            <div className="mb-4">
              <label className="block text-soft-cream/70 text-sm mb-2" htmlFor="name">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-soft-cream/40" />
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field pl-10 w-full"
                  placeholder="John Doe"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Email field */}
            <div className="mb-4">
              <label className="block text-soft-cream/70 text-sm mb-2" htmlFor="email">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-soft-cream/40" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field pl-10 w-full"
                  placeholder="you@example.com"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password field */}
            <div className="mb-4">
              <label className="block text-soft-cream/70 text-sm mb-2" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-soft-cream/40" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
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
              
              {/* Password strength indicator */}
              {formData.password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-soft-cream/60">
                      Strength: {getPasswordStrengthText(passwordStrength)}
                    </span>
                    <span className="text-xs text-soft-cream/60">
                      {passwordStrength}/5
                    </span>
                  </div>
                  <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${getPasswordStrengthColor(passwordStrength)} transition-all duration-300`}
                      style={{ width: `${(passwordStrength / 5) * 100}%` }}
                    />
                  </div>
                  
                  {/* Password requirements */}
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center text-xs">
                      <Check className={`w-3 h-3 mr-1 ${formData.password.length >= 8 ? 'text-success-green' : 'text-soft-cream/30'}`} />
                      <span className={formData.password.length >= 8 ? 'text-soft-cream/60' : 'text-soft-cream/30'}>
                        At least 8 characters
                      </span>
                    </div>
                    <div className="flex items-center text-xs">
                      <Check className={`w-3 h-3 mr-1 ${/[A-Z]/.test(formData.password) ? 'text-success-green' : 'text-soft-cream/30'}`} />
                      <span className={/[A-Z]/.test(formData.password) ? 'text-soft-cream/60' : 'text-soft-cream/30'}>
                        One uppercase letter
                      </span>
                    </div>
                    <div className="flex items-center text-xs">
                      <Check className={`w-3 h-3 mr-1 ${/[0-9]/.test(formData.password) ? 'text-success-green' : 'text-soft-cream/30'}`} />
                      <span className={/[0-9]/.test(formData.password) ? 'text-soft-cream/60' : 'text-soft-cream/30'}>
                        One number
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password field */}
            <div className="mb-6">
              <label className="block text-soft-cream/70 text-sm mb-2" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-soft-cream/40" />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="input-field pl-10 w-full"
                  placeholder="••••••••"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-soft-cream/40 hover:text-soft-cream/70"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              
              {/* Password match indicator */}
              {formData.confirmPassword && (
                <div className="mt-2 flex items-center text-xs">
                  {formData.password === formData.confirmPassword ? (
                    <>
                      <Check className="w-3 h-3 mr-1 text-success-green" />
                      <span className="text-success-green">Passwords match</span>
                    </>
                  ) : (
                    <>
                      <div className="w-3 h-3 mr-1 rounded-full bg-error-red" />
                      <span className="text-error-red">Passwords do not match</span>
                    </>
                  )}
                </div>
              )}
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
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  <span>Create Account</span>
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative flex items-center my-6">
              <div className="flex-grow border-t border-white/20"></div>
              <span className="flex-shrink mx-4 text-soft-cream/40 text-sm">or</span>
              <div className="flex-grow border-t border-white/20"></div>
            </div>

            {/* Login link */}
            <div className="text-center">
              <p className="text-soft-cream/60">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-subtle-cyan hover:text-electric-violet transition-colors font-semibold"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Terms */}
        <div className="text-center mt-6">
          <p className="text-xs text-soft-cream/40">
            By creating an account, you agree to our{' '}
            <a href="#" className="hover:text-soft-cream/60 transition-colors">Terms of Service</a>{' '}
            and{' '}
            <a href="#" className="hover:text-soft-cream/60 transition-colors">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register