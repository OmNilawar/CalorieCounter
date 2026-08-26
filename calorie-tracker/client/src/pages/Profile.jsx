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
    <div>
      <h2 className="text-xl font-semibold mb-4">Profile</h2>
      <div className="bg-white p-4 rounded shadow">
        <div className="mb-2">Name: {user?.name}</div>
        <div className="mb-2">Email: {user?.email}</div>
        <div className="mb-4">
          <button onClick={generate} className="px-3 py-2 bg-green-600 text-white rounded">Generate Link Code for Telegram</button>
        </div>
        {code && (
          <div className="p-3 bg-gray-50 rounded">
            <div className="font-mono text-lg">Link Code: {code}</div>
            <div className="text-sm text-gray-600">Send <strong>/link {code}</strong> to the Telegram bot to link your account.</div>
          </div>
        )}
      </div>
    </div>
  )
}
