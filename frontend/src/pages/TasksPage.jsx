import React, { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'

const TasksPage = () => {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [donations, setDonations] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [pickupLocation, setPickupLocation] = useState('')
  const [donationId, setDonationId] = useState('')
  const [userId, setUserId] = useState('')
  const [file, setFile] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const loadTasks = () => {
    setLoading(true)
    setError('')
    Promise.all([api.get('/api/tasks'), api.get('/api/users'), api.get('/api/donations')])
      .then(([tRes, uRes, dRes]) => {
        setTasks(Array.isArray(tRes.data) ? tRes.data : [])
        setUsers(Array.isArray(uRes.data) ? uRes.data : [])
        setDonations(Array.isArray(dRes.data) ? dRes.data : [])
      })
      .catch((err) => setError(err.response?.data?.message || 'Unable to load tasks'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    Promise.all([api.get('/api/tasks'), api.get('/api/users'), api.get('/api/donations')])
      .then(([tRes, uRes, dRes]) => {
        if (!active) return
        setTasks(Array.isArray(tRes.data) ? tRes.data : [])
        setUsers(Array.isArray(uRes.data) ? uRes.data : [])
        setDonations(Array.isArray(dRes.data) ? dRes.data : [])
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Unable to load tasks')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const canCreate = user?.role === 'Donor' || user?.role === 'NGO' || user?.role === 'Admin'
  const currentUserId = String(user?._id || user?.id || '')

  const canCompleteTask = (t) => {
    if (user?.role === 'Admin') return true
    if (!t.userId) return true
    return String(t.userId?._id || t.userId || '') === currentUserId
  }

  const canDeleteTask = (t) =>
    user?.role === 'Admin' || (t.createdBy && String(t.createdBy) === currentUserId)

  const handleAddTask = async (e) => {
    e.preventDefault()
    if (submitting) return
    setError('')
    setFeedback('')
    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('description', description.trim())
      formData.append('pickupLocation', pickupLocation.trim())
      formData.append('status', 'Pending')
      if (donationId) formData.append('donationId', donationId)
      if (userId) formData.append('userId', userId)
      if (file) formData.append('attachment', file)

      const res = await api.post('/api/tasks', formData)
      setTasks((prev) => [res.data, ...prev])
      setTitle('')
      setDescription('')
      setPickupLocation('')
      setDonationId('')
      setUserId('')
      setFile(null)
      setFeedback('Pickup task created.')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const markCompleted = async (id) => {
    setError('')
    setFeedback('')
    try {
      const res = await api.put(`/api/tasks/${id}`, { status: 'Completed' })
      setTasks((prev) => prev.map((t) => (t._id === id ? res.data : t)))
      setFeedback('Task marked completed.')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    }
  }

  const deleteTask = async (id) => {
    setError('')
    setFeedback('')
    try {
      await api.delete(`/api/tasks/${id}`)
      setTasks((prev) => prev.filter((t) => t._id !== id))
      setConfirmDeleteId(null)
      setFeedback('Task deleted.')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1B2A22]">Tasks &amp; Pickups</h1>
        <p className="text-sm text-[#526158]">
          Coordinate volunteer food pickups ({tasks.length} total).
        </p>
      </div>

      {error && (
        <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadTasks}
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

      {canCreate && (
        <form onSubmit={handleAddTask} className="bg-white border border-[#DCDAD0] rounded-xl p-5 space-y-4">
          <h2 className="font-bold text-[#1B2A22]">Create Pickup Task</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label htmlFor="task-title" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Task Title
              </label>
              <input
                id="task-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Collect bread crates"
                required
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="task-location" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Pickup Location
              </label>
              <input
                id="task-location"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder="42 Market Street"
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="task-desc" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Description
              </label>
              <input
                id="task-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Gate instructions or notes"
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="task-donation" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Donation (optional)
              </label>
              <select
                id="task-donation"
                value={donationId}
                onChange={(e) => setDonationId(e.target.value)}
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Select donation...</option>
                {donations.map((d) => (
                  <option key={d._id} value={d._id}>{d.foodItem} ({d.quantityKg} kg)</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-volunteer" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Assign Volunteer (optional)
              </label>
              <select
                id="task-volunteer"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Select volunteer...</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-file" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Attachment Image (max 5 MB)
              </label>
              <input
                id="task-file"
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-[#265C40] hover:bg-[#1D4731] text-white text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Creating...' : 'Add Task'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="bg-white border border-[#DCDAD0] rounded-xl p-6 text-sm text-[#526158]">
          Loading tasks...
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white border border-[#DCDAD0] rounded-xl p-8 text-center text-sm text-[#526158]">
          No pickup tasks scheduled yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((t) => (
            <article key={t._id} className="bg-white border border-[#DCDAD0] rounded-xl overflow-hidden flex flex-col">
              {t.attachmentUrl && (
                <img
                  src={t.attachmentUrl}
                  alt={`Attachment for ${t.title}`}
                  loading="lazy"
                  className="w-full h-36 object-cover bg-[#EFEDE6]"
                />
              )}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm text-[#1B2A22]">{t.title}</h3>
                    <span className="text-[11px] font-semibold bg-[#EFEDE6] text-[#1B2A22] px-2 py-0.5 rounded shrink-0">
                      {t.status}
                    </span>
                  </div>
                  {t.description && <p className="text-xs text-[#526158]">{t.description}</p>}
                  {t.pickupLocation && (
                    <p className="text-xs text-[#526158]">Location: {t.pickupLocation}</p>
                  )}
                  {t.userId?.name && (
                    <p className="text-xs font-medium text-[#265C40]">Volunteer: {t.userId.name}</p>
                  )}
                </div>

                {(canCompleteTask(t) || canDeleteTask(t)) && (
                  <div className="pt-2.5 border-t border-[#DCDAD0] text-xs space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {t.status !== 'Completed' && canCompleteTask(t) && (
                        <button
                          type="button"
                          onClick={() => markCompleted(t._id)}
                          className="bg-[#265C40] hover:bg-[#1D4731] text-white px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                        >
                          Mark Completed
                        </button>
                      )}
                      {canDeleteTask(t) && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(t._id)}
                          className="bg-red-50 text-red-700 px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                    </div>

                    {confirmDeleteId === t._id && (
                      <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 flex items-center justify-between gap-2">
                        <span className="text-red-800 font-medium">Confirm delete?</span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => deleteTask(t._id)}
                            className="bg-red-700 text-white px-2.5 py-1 rounded font-semibold cursor-pointer"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="bg-white border border-red-200 text-red-800 px-2.5 py-1 rounded font-semibold cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default TasksPage
