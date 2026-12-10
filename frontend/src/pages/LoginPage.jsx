import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Sprout } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { PLATFORM_IMAGES } from '../config/foodImages'

const LoginPage = () => {
  const navigate = useNavigate()
  const { login, register } = useAuth()
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState('Donor')
  const [organizationName, setOrganizationName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)
    try {
      if (isRegister) {
        await register({ name, email, password, role, organizationName })
      } else {
        await login({ email, password })
      }
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#F8F7F3] text-[#1B2A22]">
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-[#1B2A22] text-white overflow-hidden">
        <img
          src={PLATFORM_IMAGES.heroVolunteers.src}
          alt={PLATFORM_IMAGES.heroVolunteers.alt}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-lg bg-[#265C40] flex items-center justify-center">
            <Sprout className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-bold text-base">Hyperlocal Food Rescue</span>
        </div>

        <div className="relative z-10 max-w-md space-y-3">
          <h1 className="text-3xl font-bold leading-tight">
            Rescue surplus food before it goes to waste.
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            Connect local kitchens, bakeries, and markets with nearby NGOs and volunteer couriers.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-[#DCDAD0] rounded-xl p-6 sm:p-8 space-y-5 shadow-xs">
          <div>
            <h2 className="text-2xl font-bold text-[#1B2A22]">
              {isRegister ? 'Create your account' : 'Sign in'}
            </h2>
            <p className="text-sm text-[#526158] mt-1">
              {isRegister
                ? 'Join as a Donor, NGO coordinator, or Volunteer.'
                : 'Access your Hyperlocal Food Rescue workspace.'}
            </p>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    placeholder="Arjun Mehta"
                    className="w-full bg-white border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="auth-role" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                      Role
                    </label>
                    <select
                      id="auth-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full bg-white border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="Donor">Donor</option>
                      <option value="NGO">NGO</option>
                      <option value="Volunteer">Volunteer</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="auth-org" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                      Organization (optional)
                    </label>
                    <input
                      id="auth-org"
                      type="text"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      autoComplete="organization"
                      placeholder="Local Kitchen"
                      className="w-full bg-white border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full bg-white border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-white border border-[#DCDAD0] rounded-lg px-3 py-2 pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#526158] hover:text-[#1B2A22] p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#265C40] hover:bg-[#1D4731] text-white font-semibold py-2.5 rounded-lg text-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="pt-3 border-t border-[#DCDAD0] flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setIsRegister((p) => !p)
                setError('')
              }}
              className="font-semibold text-[#265C40] hover:underline cursor-pointer"
            >
              {isRegister ? 'Already have an account? Sign in' : 'Need an account? Register'}
            </button>
            <Link to="/about" className="text-[#526158] hover:text-[#1B2A22] font-medium">
              About
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
