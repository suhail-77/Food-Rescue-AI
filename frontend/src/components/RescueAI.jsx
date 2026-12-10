import React, { useState } from 'react'
import { MessageSquare, Send, X } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'

const RescueAI = () => {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [conversationId, setConversationId] = useState('')
  const [loading, setLoading] = useState(false)

  if (!user) return null

  const sendMessage = async (e) => {
    e.preventDefault()
    const text = input.trim()
    if (!text || loading) return

    setMessages((prev) => [...prev, { role: 'user', text }])
    setInput('')
    setLoading(true)

    try {
      const res = await api.post('/api/ai/chat', { message: text, conversationId })
      if (res.data.conversationId) setConversationId(res.data.conversationId)
      setMessages((prev) => [...prev, { role: 'assistant', text: res.data.reply }])
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to reach RescueAI.'
      setMessages((prev) => [...prev, { role: 'error', text: msg }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open RescueAI assistant"
          className="inline-flex items-center gap-2 bg-[#265C40] hover:bg-[#1D4731] text-white text-sm font-semibold px-4 py-2.5 rounded-full shadow-md cursor-pointer"
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span>RescueAI</span>
        </button>
      ) : (
        <section
          aria-label="RescueAI Assistant"
          className="w-80 sm:w-96 h-96 bg-white border border-[#DCDAD0] rounded-xl shadow-lg flex flex-col overflow-hidden"
        >
          <header className="bg-[#265C40] text-white px-4 py-2.5 flex items-center justify-between">
            <span className="font-semibold text-sm">RescueAI Assistant</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close RescueAI"
              className="p-1 rounded hover:bg-white/15 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#F8F7F3] text-xs">
            {messages.length === 0 && (
              <p className="text-[#526158] bg-white border border-[#DCDAD0] rounded-lg p-3">
                Ask how to publish a donation, reserve available food, or estimate servings.
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-2.5 rounded-lg max-w-[85%] whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#265C40] text-white ml-auto'
                    : m.role === 'error'
                      ? 'bg-red-50 border border-red-200 text-red-800'
                      : 'bg-white border border-[#DCDAD0] text-[#1B2A22]'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && <p className="text-[#526158]" role="status">RescueAI is typing...</p>}
          </div>

          <form onSubmit={sendMessage} className="p-2.5 bg-white border-t border-[#DCDAD0] flex gap-2">
            <label htmlFor="rescueai-input" className="sr-only">Message RescueAI</label>
            <input
              id="rescueai-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask RescueAI..."
              className="flex-1 border border-[#DCDAD0] rounded-lg px-3 py-1.5 text-xs"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="bg-[#265C40] hover:bg-[#1D4731] text-white p-2 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </div>
  )
}

export default RescueAI
