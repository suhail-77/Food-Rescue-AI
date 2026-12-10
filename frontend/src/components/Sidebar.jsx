import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Users,
  ClipboardCheck,
  Info,
  Settings,
} from 'lucide-react'

const LINKS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/donations', label: 'Donations', icon: Package },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/tasks', label: 'Tasks', icon: ClipboardCheck },
  { to: '/about', label: 'About', icon: Info },
  { to: '/settings', label: 'Settings', icon: Settings },
]

const Sidebar = () => {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#265C40] text-white font-semibold'
        : 'text-[#1B2A22]/80 hover:bg-[#EFEDE6] hover:text-[#1B2A22]'
    }`

  return (
    <>
      <aside className="hidden md:flex flex-col justify-between w-52 bg-white border-r border-[#DCDAD0] p-4 shrink-0" aria-label="Sidebar navigation">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#526158] px-3 mb-2">
            Navigation
          </p>
          <nav className="space-y-1">
            {LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClass}>
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <p className="text-xs text-[#526158] px-3 pt-4 border-t border-[#DCDAD0]">
          Connecting local food donors, NGOs, and volunteers.
        </p>
      </aside>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden flex flex-wrap gap-1.5 bg-white border-b border-[#DCDAD0] px-4 py-2.5"
      >
        {LINKS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                isActive ? 'bg-[#265C40] text-white' : 'bg-[#EFEDE6] text-[#1B2A22]'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

export default Sidebar
