import React, { useContext } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Meals from './pages/Meals'
import MealDetail from './pages/MealDetail'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Register from './pages/Register'
import { AuthContext } from './context/AuthContext'

export default function App() {
  const { user, logout } = useContext(AuthContext)
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="p-4 bg-white shadow">
        <div className="container mx-auto flex items-center justify-between">
          <Link to="/" className="font-bold">Calorie Tracker</Link>
          <nav className="space-x-4">
            {user ? (
              <>
                <span className="text-sm">{user.name || user.email}</span>
                <button onClick={() => { logout(); navigate('/login') }} className="text-sm text-red-600">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm">Login</Link>
                <Link to="/register" className="text-sm">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="container mx-auto p-4">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/meals" element={<Meals />} />
          <Route path="/meals/:id" element={<MealDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </div>
  )
}
