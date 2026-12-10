import React from 'react'
import { useAuth } from '../context/AuthContext'

const SettingsPage = () => {
  const { user } = useAuth()

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-[#1B2A22]">Account Settings</h1>
        <p className="text-sm text-[#526158]">Details from your authenticated session.</p>
      </div>

      <dl className="bg-white border border-[#DCDAD0] rounded-xl divide-y divide-[#DCDAD0] text-sm">
        <div className="flex justify-between px-5 py-3.5">
          <dt className="text-[#526158]">Name</dt>
          <dd className="font-semibold text-[#1B2A22]">{user?.name || '—'}</dd>
        </div>
        <div className="flex justify-between px-5 py-3.5">
          <dt className="text-[#526158]">Email</dt>
          <dd className="font-semibold text-[#1B2A22]">{user?.email || '—'}</dd>
        </div>
        <div className="flex justify-between px-5 py-3.5">
          <dt className="text-[#526158]">Role</dt>
          <dd className="font-semibold text-[#265C40]">{user?.role || '—'}</dd>
        </div>
        <div className="flex justify-between px-5 py-3.5">
          <dt className="text-[#526158]">Organization</dt>
          <dd className="font-semibold text-[#1B2A22]">
            {user?.organizationName || 'Individual'}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export default SettingsPage
