import React, { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const { register, login } = useContext(AuthContext)
  const navigate = useNavigate()

  const onSubmit = async e => {
    e.preventDefault()
    try {
      await register(name, email, password)
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    }
  }

  return (
    <div className="mx-auto max-w-md pt-8">
      <div className="mb-8"><div className="eyebrow">Start tracking</div><h2 className="mt-2 text-4xl font-bold">Make every meal count.</h2></div>
      <div className="surface p-6">
      {error && <div className="mb-4 rounded border border-red-900 bg-red-950/40 p-3 text-red-200">{error}</div>}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="eyebrow">Name</label>
          <input value={name} onChange={e => setName(e.target.value)} className="input-dark mt-2 px-3 py-3" />
        </div>
        <div>
          <label className="eyebrow">Email</label>
          <input value={email} onChange={e => setEmail(e.target.value)} className="input-dark mt-2 px-3 py-3" />
        </div>
        <div>
          <label className="eyebrow">Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input-dark mt-2 px-3 py-3" />
        </div>
        <div>
          <button className="button-primary w-full px-4 py-3">Create account</button>
        </div>
      </form>
      </div>
    </div>
  )
}
