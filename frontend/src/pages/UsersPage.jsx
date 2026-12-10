import React, { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'

const UsersPage = () => {
  const { user } = useAuth()
  const [users, setUsers] = useState([])
  const [roleFilter, setRoleFilter] = useState('All')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Donor',
    organizationName: '',
  })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const loadUsers = () => {
    setLoading(true)
    setError('')
    api
      .get('/api/users')
      .then((res) => setUsers(Array.isArray(res.data) ? res.data : []))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load users'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api
      .get('/api/users')
      .then((res) => {
        if (active) setUsers(Array.isArray(res.data) ? res.data : [])
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Unable to load users')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const isAdmin = user?.role === 'Admin'

  const handleAddUser = async (e) => {
    e.preventDefault()
    if (submitting) return
    setError('')
    setFeedback('')
    setSubmitting(true)
    try {
      const res = await api.post('/api/users', formData)
      setUsers((prev) => [res.data, ...prev])
      setFormData({ name: '', email: '', password: '', role: 'Donor', organizationName: '' })
      setFeedback('User created.')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    setError('')
    setFeedback('')
    try {
      await api.delete(`/api/users/${id}`)
      setUsers((prev) => prev.filter((u) => u._id !== id))
      setConfirmDeleteId(null)
      setFeedback('User removed.')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    }
  }

  const filtered = users.filter((u) => roleFilter === 'All' || u.role === roleFilter)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2A22]">Community Users</h1>
          <p className="text-sm text-[#526158]">
            Registered Donors, NGOs, Volunteers, and Admins ({users.length} total).
          </p>
        </div>

        <div>
          <label htmlFor="users-role-filter" className="sr-only">Filter users by role</label>
          <select
            id="users-role-filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="border border-[#DCDAD0] bg-white rounded-lg px-3 py-2 text-sm w-44"
          >
            <option value="All">All Roles</option>
            <option value="Donor">Donor</option>
            <option value="NGO">NGO</option>
            <option value="Volunteer">Volunteer</option>
            <option value="Admin">Admin</option>
          </select>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadUsers}
            className="inline-flex items-center gap-1 bg-white border border-red-200 px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" /> Retry
          </button>
        </div>
      )}

      {feedback && (
        <div role="status" className="p-3 bg-[#EFEDE6] border border-[#265C40]/30 text-[#1B2A22] rounded-xl text-sm font-medium">
          {feedback}
        </div>
      )}

      {isAdmin && (
        <form onSubmit={handleAddUser} className="bg-white border border-[#DCDAD0] rounded-xl p-5 space-y-4">
          <h2 className="font-bold text-[#1B2A22]">Add User (Admin)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label htmlFor="u-name" className="block text-xs font-semibold text-[#1B2A22] mb-1">Full Name</label>
              <input
                id="u-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Full name"
                required
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="u-email" className="block text-xs font-semibold text-[#1B2A22] mb-1">Email</label>
              <input
                id="u-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Email"
                required
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="u-pass" className="block text-xs font-semibold text-[#1B2A22] mb-1">Password</label>
              <input
                id="u-pass"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Min 6 chars"
                required
                minLength={6}
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="u-role" className="block text-xs font-semibold text-[#1B2A22] mb-1">Role</label>
              <select
                id="u-role"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              >
                <option value="Donor">Donor</option>
                <option value="NGO">NGO</option>
                <option value="Volunteer">Volunteer</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div>
              <label htmlFor="u-org" className="block text-xs font-semibold text-[#1B2A22] mb-1">Organization</label>
              <input
                id="u-org"
                value={formData.organizationName}
                onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
                placeholder="Optional"
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#265C40] hover:bg-[#1D4731] text-white text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Adding...' : 'Add User'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="bg-white border border-[#DCDAD0] rounded-xl p-6 text-sm text-[#526158]">
          Loading users...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#DCDAD0] rounded-xl p-8 text-center text-sm text-[#526158]">
          No users match the selected role.
        </div>
      ) : (
        <div className="bg-white border border-[#DCDAD0] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8F7F3] border-b border-[#DCDAD0] text-xs uppercase text-[#526158]">
              <tr>
                <th className="px-4 py-3">Name</th>
                {isAdmin && <th className="px-4 py-3">Email</th>}
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Organization</th>
                {isAdmin && <th className="px-4 py-3 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCDAD0]">
              {filtered.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-semibold text-[#1B2A22]">{u.name}</td>
                  {isAdmin && <td className="px-4 py-3 text-[#526158]">{u.email || '—'}</td>}
                  <td className="px-4 py-3">
                    <span className="text-xs bg-[#EFEDE6] text-[#265C40] px-2 py-0.5 rounded font-semibold">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#526158]">{u.organizationName || '—'}</td>
                  {isAdmin && (
                    <td className="px-4 py-3 text-right">
                      {confirmDeleteId === u._id ? (
                        <span className="inline-flex items-center gap-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() => handleDelete(u._id)}
                            className="bg-red-700 text-white px-2 py-1 rounded font-semibold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="bg-[#EFEDE6] text-[#1B2A22] px-2 py-1 rounded font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(u._id)}
                          className="text-xs text-red-700 hover:underline font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default UsersPage
