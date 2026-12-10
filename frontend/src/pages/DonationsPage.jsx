import React, { useEffect, useState } from 'react'
import { Sparkles, RefreshCw } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { getDonationImage } from '../config/foodImages'

const CATEGORIES = ['Cooked Meals', 'Bakery & Bread', 'Fresh Produce', 'Packaged Dry Goods']

const DonationsPage = () => {
  const { user } = useAuth()
  const [donations, setDonations] = useState([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [editId, setEditId] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [formData, setFormData] = useState({
    foodItem: '',
    category: 'Cooked Meals',
    quantityKg: '',
    pickupAddress: '',
    description: '',
  })
  const [aiSuggestion, setAiSuggestion] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const fetchDonations = (qVal = search, catVal = categoryFilter, stVal = statusFilter) => {
    setLoading(true)
    setError('')
    const params = new URLSearchParams()
    if (qVal.trim()) params.set('q', qVal.trim())
    if (catVal !== 'All') params.set('category', catVal)
    if (stVal !== 'All') params.set('status', stVal)
    const qs = params.toString()

    api
      .get(`/api/donations${qs ? `?${qs}` : ''}`)
      .then((res) => setDonations(Array.isArray(res.data) ? res.data : []))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load donations'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    const params = new URLSearchParams()
    if (search.trim()) params.set('q', search.trim())
    if (categoryFilter !== 'All') params.set('category', categoryFilter)
    if (statusFilter !== 'All') params.set('status', statusFilter)
    const qs = params.toString()

    api
      .get(`/api/donations${qs ? `?${qs}` : ''}`)
      .then((res) => {
        if (active) setDonations(Array.isArray(res.data) ? res.data : [])
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Unable to load donations')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [search, categoryFilter, statusFilter])

  const canCreate = user?.role === 'Donor' || user?.role === 'Admin'
  const canReserve = user?.role === 'NGO' || user?.role === 'Admin'

  const canModify = (d) =>
    user?.role === 'Admin' ||
    String(d.donorId?._id || d.donorId || '') === String(user?._id || user?.id || '')

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const resetForm = () => {
    setEditId(null)
    setAiSuggestion(null)
    setFormData({
      foodItem: '',
      category: 'Cooked Meals',
      quantityKg: '',
      pickupAddress: '',
      description: '',
    })
  }

  const handleImproveWithAi = async () => {
    if (!formData.foodItem.trim()) {
      setError('Enter a food item name first so RescueAI can assist.')
      return
    }
    setError('')
    setAiLoading(true)
    try {
      const res = await api.post('/api/ai/improve-donation', {
        foodItem: formData.foodItem.trim(),
        category: formData.category,
        quantityKg: formData.quantityKg,
      })
      setAiSuggestion(res.data.suggestion || null)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to reach RescueAI')
    } finally {
      setAiLoading(false)
    }
  }

  const applyAiSuggestion = () => {
    if (!aiSuggestion) return
    setFormData((prev) => ({
      ...prev,
      description: aiSuggestion.suggestedDescription || prev.description,
      category: CATEGORIES.includes(aiSuggestion.suggestedCategory)
        ? aiSuggestion.suggestedCategory
        : prev.category,
    }))
    setAiSuggestion(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    setError('')
    setFeedback('')
    setSaving(true)
    try {
      const payload = {
        foodItem: formData.foodItem.trim(),
        category: formData.category,
        quantityKg: Number(formData.quantityKg),
        pickupAddress: formData.pickupAddress.trim(),
        description: formData.description.trim(),
      }
      if (editId) {
        const res = await api.put(`/api/donations/${editId}`, payload)
        setDonations((prev) => prev.map((d) => (d._id === editId ? res.data : d)))
        setFeedback('Donation updated.')
      } else {
        const res = await api.post('/api/donations', payload)
        setDonations((prev) => [res.data, ...prev])
        setFeedback('Donation published.')
      }
      resetForm()
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (d) => {
    setEditId(d._id)
    setFeedback('')
    setFormData({
      foodItem: d.foodItem || '',
      category: d.category || 'Cooked Meals',
      quantityKg: String(d.quantityKg || ''),
      pickupAddress: d.pickupAddress || '',
      description: d.description || '',
    })
  }

  const handleReserve = async (id) => {
    setError('')
    setFeedback('')
    try {
      const res = await api.post(`/api/donations/${id}/reserve`)
      setDonations((prev) => prev.map((d) => (d._id === id ? res.data : d)))
      setFeedback('Donation reserved for pickup.')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    }
  }

  const handleDelete = async (id) => {
    setError('')
    setFeedback('')
    try {
      await api.delete(`/api/donations/${id}`)
      setDonations((prev) => prev.filter((d) => d._id !== id))
      setConfirmDeleteId(null)
      setFeedback('Donation deleted.')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2A22]">Surplus Food Donations</h1>
          <p className="text-sm text-[#526158]">
            Browse, filter, and manage surplus food listings ({donations.length} shown).
          </p>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => fetchDonations()}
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

      {(canCreate || editId) && (
        <form onSubmit={handleSubmit} className="bg-white border border-[#DCDAD0] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-[#1B2A22]">
              {editId ? 'Edit Donation' : 'Publish New Donation'}
            </h2>
            <button
              type="button"
              onClick={handleImproveWithAi}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 text-xs bg-[#EFEDE6] hover:bg-[#E2DFD5] text-[#1B2A22] px-3 py-1.5 rounded-lg font-semibold cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D98A2B]" aria-hidden="true" />
              {aiLoading ? 'Generating...' : 'Improve with RescueAI'}
            </button>
          </div>

          {aiSuggestion && (
            <div className="p-4 rounded-lg bg-[#F8F7F3] border border-[#DCDAD0] text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#265C40]">RescueAI Draft Suggestion</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={applyAiSuggestion}
                    className="bg-[#265C40] text-white px-2.5 py-1 rounded font-semibold cursor-pointer"
                  >
                    Apply to Form
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiSuggestion(null)}
                    className="text-[#526158] hover:text-[#1B2A22] px-2 py-1 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
              <p className="text-[#1B2A22]">{aiSuggestion.suggestedDescription}</p>
              <p className="text-[#526158]">
                Category: <strong>{aiSuggestion.suggestedCategory}</strong> &bull; {aiSuggestion.estimatedServings}
              </p>
              {Array.isArray(aiSuggestion.missingDetails) && aiSuggestion.missingDetails.length > 0 && (
                <ul className="list-disc list-inside text-[#526158]">
                  {aiSuggestion.missingDetails.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="don-foodItem" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Food Item
              </label>
              <input
                id="don-foodItem"
                name="foodItem"
                value={formData.foodItem}
                onChange={handleChange}
                placeholder="e.g. Vegetable Rice"
                required
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="don-category" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Category
              </label>
              <select
                id="don-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="don-qty" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Quantity (kg)
              </label>
              <input
                id="don-qty"
                name="quantityKg"
                type="number"
                min="1"
                max="500"
                value={formData.quantityKg}
                onChange={handleChange}
                placeholder="15"
                required
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="don-address" className="block text-xs font-semibold text-[#1B2A22] mb-1">
                Pickup Address
              </label>
              <input
                id="don-address"
                name="pickupAddress"
                value={formData.pickupAddress}
                onChange={handleChange}
                placeholder="42 Market Road"
                className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="don-desc" className="block text-xs font-semibold text-[#1B2A22] mb-1">
              Description &amp; Handling Notes
            </label>
            <input
              id="don-desc"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Packaging details or pickup window"
              className="w-full border border-[#DCDAD0] rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-[#265C40] hover:bg-[#1D4731] text-white text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : editId ? 'Save Changes' : 'Publish Donation'}
            </button>
            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-[#EFEDE6] text-[#1B2A22] text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="filter-search" className="sr-only">Search donations</label>
          <input
            id="filter-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by food name..."
            className="w-full border border-[#DCDAD0] bg-white rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="filter-cat" className="sr-only">Filter by category</label>
          <select
            id="filter-cat"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full border border-[#DCDAD0] bg-white rounded-lg px-3 py-2 text-sm"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-status" className="sr-only">Filter by status</label>
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full border border-[#DCDAD0] bg-white rounded-lg px-3 py-2 text-sm"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Reserved">Reserved</option>
            <option value="Picked Up">Picked Up</option>
            <option value="Delivered">Delivered</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-[#DCDAD0] rounded-xl p-6 text-sm text-[#526158]">
          Loading donations...
        </div>
      ) : donations.length === 0 ? (
        <div className="bg-white border border-[#DCDAD0] rounded-xl p-8 text-center text-sm text-[#526158]">
          No donations match your current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {donations.map((d) => (
            <article key={d._id} className="bg-white border border-[#DCDAD0] rounded-xl overflow-hidden flex flex-col">
              <img
                src={getDonationImage(d)}
                alt={`${d.foodItem} (${d.category})`}
                loading="lazy"
                className="w-full h-40 object-cover bg-[#EFEDE6]"
              />
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm text-[#1B2A22]">{d.foodItem}</h3>
                    <span className="text-[11px] font-semibold bg-[#EFEDE6] text-[#1B2A22] px-2 py-0.5 rounded shrink-0">
                      {d.status || 'Available'}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#265C40]">
                    {d.category} &bull; {d.quantityKg} kg
                  </p>
                  {d.description && <p className="text-xs text-[#526158]">{d.description}</p>}
                  {d.pickupAddress && (
                    <p className="text-xs text-[#526158]">Pickup: {d.pickupAddress}</p>
                  )}
                </div>

                <div className="pt-2.5 border-t border-[#DCDAD0] text-xs space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {canReserve && d.status === 'Available' && (
                      <button
                        type="button"
                        onClick={() => handleReserve(d._id)}
                        className="bg-[#265C40] hover:bg-[#1D4731] text-white px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                      >
                        Reserve
                      </button>
                    )}
                    {canModify(d) && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleEdit(d)}
                          className="bg-[#EFEDE6] text-[#1B2A22] px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(d._id)}
                          className="bg-red-50 text-red-700 px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>

                  {confirmDeleteId === d._id && (
                    <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 flex items-center justify-between gap-2">
                      <span className="text-red-800 font-medium">Confirm delete?</span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(d._id)}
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
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default DonationsPage
