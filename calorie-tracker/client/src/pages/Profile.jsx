import React, { useEffect, useState, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import API from '../services/api'

export default function Profile() {
  const { user } = useContext(AuthContext)
  const [code, setCode] = useState(null)

  const generate = async () => {
    const res = await API.post('/users/link-code')
    setCode(res.data.code)
  }

  useEffect(() => { if (!user) return; }, [user])

  return (
    <div className="space-y-6">
      <div><div className="eyebrow">Account settings</div><h2 className="mt-2 text-4xl font-bold">Profile</h2></div>
      <div className="surface max-w-2xl p-6">
        <div className="grid gap-4 border-b border-[#344139] pb-6 sm:grid-cols-2"><div><span className="eyebrow">Name</span><div className="mt-1 text-lg">{user?.name}</div></div><div><span className="eyebrow">Email</span><div className="mt-1 text-lg break-all">{user?.email}</div></div></div>
        <div className="mt-6"><div className="eyebrow">Telegram connection</div><p className="mt-2 muted">Link your bot account to automatically save meals from photos.</p>
          <button onClick={generate} className="button-primary mt-4 px-4 py-3">Generate Telegram link code</button>
        </div>
        {code && (
          <div className="surface-soft mt-5 p-4">
            <div className="eyebrow">One-time code</div><div className="mt-2 font-mono text-2xl accent">{code}</div>
            <div className="mt-2 text-sm muted">Send <strong className="text-[#f4f1e8]">/link {code}</strong> to the Telegram bot.</div>
          </div>
        )}
      </div>
    </div>
  )
}
