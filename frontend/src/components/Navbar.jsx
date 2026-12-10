import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sprout, LogOut, LogIn } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#DCDAD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#265C40] text-white flex items-center justify-center shrink-0">
            <Sprout className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <span className="text-sm sm:text-base font-bold text-[#1B2A22] block leading-tight">
              Hyperlocal Food Rescue
            </span>
            <span className="text-[11px] text-[#526158] block leading-none">
              Community Surplus Network
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <div className="hidden sm:flex items-center gap-2 text-xs text-[#1B2A22]">
                <span className="font-semibold">{user.name}</span>
                <span className="px-2 py-0.5 rounded bg-[#EFEDE6] text-[#265C40] font-semibold">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 bg-[#EFEDE6] hover:bg-[#E2DFD5] text-[#1B2A22] text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 bg-[#265C40] hover:bg-[#1D4731] text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
