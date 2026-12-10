import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Plus, RefreshCw } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { getDonationImage } from '../config/foodImages'

const ROLE_CTA = {
  Donor: { to: '/donations', label: 'Publish Donation' },
  NGO: { to: '/donations', label: 'Browse Available Food' },
  Volunteer: { to: '/tasks', label: 'View Pickup Runs' },
  Admin: { to: '/users', label: 'Manage Network' },
}

const DashBoard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [donations, setDonations] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchOverview = () => {
    setLoading(true)
    setError('')
    Promise.all([
      api.get('/api/stats'),
      api.get('/api/donations?limit=6'),
      api.get('/api/tasks'),
    ])
      .then(([sRes, dRes, tRes]) => {
        setStats(sRes.data)
        setDonations(Array.isArray(dRes.data) ? dRes.data : [])
        setTasks(Array.isArray(tRes.data) ? tRes.data : [])
      })
      .catch((err) => setError(err.response?.data?.message || 'Unable to load dashboard data'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    Promise.all([
      api.get('/api/stats'),
      api.get('/api/donations?limit=6'),
      api.get('/api/tasks'),
    ])
      .then(([sRes, dRes, tRes]) => {
        if (!active) return
        setStats(sRes.data)
        setDonations(Array.isArray(dRes.data) ? dRes.data : [])
        setTasks(Array.isArray(tRes.data) ? tRes.data : [])
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Unable to load dashboard data')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const primaryCta = ROLE_CTA[user?.role] || ROLE_CTA.Donor

  return (
    <div className="space-y-6">
      <section className="bg-white border border-[#DCDAD0] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#265C40]">
            {user?.role || 'Member'} Overview
          </p>
          <h1 className="text-2xl font-bold text-[#1B2A22] mt-1">
            Welcome back, {user?.name}
          </h1>
          <p className="text-sm text-[#526158] mt-1">
            Track surplus food availability, NGO reservations, and volunteer pickups.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to={primaryCta.to}
            className="inline-flex items-center gap-1.5 bg-[#265C40] hover:bg-[#1D4731] text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{primaryCta.label}</span>
          </Link>
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1.5 bg-[#EFEDE6] hover:bg-[#E2DFD5] text-[#1B2A22] text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            <span>Tasks</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchOverview}
            className="inline-flex items-center gap-1.5 bg-white border border-red-200 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-[#DCDAD0] rounded-xl p-6 text-sm text-[#526158]">
          Loading dashboard summary...
        </div>
      ) : (
        !error &&
        stats && (
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4" aria-label="Key metrics">
            <div className="bg-white border border-[#DCDAD0] rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#526158]">
                Available Donations
              </p>
              <p className="text-3xl font-bold text-[#265C40] mt-2 tabular-nums">
                {stats.availableDonations}
              </p>
              <p className="text-xs text-[#526158] mt-1">
                Out of {stats.totalDonations} total recorded
              </p>
            </div>

            <div className="bg-white border border-[#DCDAD0] rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#526158]">
                Pending Pickups
              </p>
              <p className="text-3xl font-bold text-[#D98A2B] mt-2 tabular-nums">
                {stats.pendingTasks}
              </p>
              <p className="text-xs text-[#526158] mt-1">
                {stats.completedPickups} completed runs
              </p>
            </div>

            <div className="bg-white border border-[#DCDAD0] rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#526158]">
                Community Partners
              </p>
              <p className="text-3xl font-bold text-[#1B2A22] mt-2 tabular-nums">
                {stats.totalNGOs + stats.totalVolunteers}
              </p>
              <p className="text-xs text-[#526158] mt-1">
                {stats.totalNGOs} NGOs &bull; {stats.totalVolunteers} Volunteers
              </p>
            </div>
          </section>
        )
      )}

      <section className="bg-white border border-[#DCDAD0] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1B2A22]">Recent Donations</h2>
          <Link to="/donations" className="text-xs font-semibold text-[#265C40] hover:underline">
            View all donations
          </Link>
        </div>

        {!loading && !error && donations.length === 0 ? (
          <p className="text-sm text-[#526158]">No donations recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {donations.slice(0, 6).map((d) => (
              <article key={d._id} className="border border-[#DCDAD0] rounded-lg overflow-hidden bg-white">
                <img
                  src={getDonationImage(d)}
                  alt={`${d.foodItem} (${d.category})`}
                  loading="lazy"
                  className="w-full h-36 object-cover bg-[#EFEDE6]"
                />
                <div className="p-3.5 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm text-[#1B2A22] truncate">{d.foodItem}</h3>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#EFEDE6] text-[#1B2A22] shrink-0">
                      {d.status || 'Available'}
                    </span>
                  </div>
                  <p className="text-xs text-[#526158]">
                    {d.category} &bull; {d.quantityKg} kg
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="bg-white border border-[#DCDAD0] rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1B2A22]">Recent Tasks</h2>
          <Link to="/tasks" className="text-xs font-semibold text-[#265C40] hover:underline">
            View all tasks
          </Link>
        </div>
        {!loading && !error && tasks.length === 0 ? (
          <p className="text-sm text-[#526158]">No pickup tasks scheduled yet.</p>
        ) : (
          <ul className="divide-y divide-[#DCDAD0] text-sm">
            {tasks.slice(0, 5).map((t) => (
              <li key={t._id} className="py-2.5 flex items-center justify-between gap-3">
                <span className="font-medium text-[#1B2A22] truncate">{t.title}</span>
                <span className="text-xs px-2.5 py-0.5 rounded bg-[#EFEDE6] text-[#1B2A22] font-medium shrink-0">
                  {t.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default DashBoard
