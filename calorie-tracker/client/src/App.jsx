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
    <div className="app-shell">
      <header className="app-header">
        <div className="content-wrap !py-4 flex items-center justify-between">
          <Link to="/" className="brand-mark font-bold text-lg">CALORIE / TRACKER</Link>
          <nav className="flex items-center gap-5 text-sm font-semibold">
            {user ? (
              <>
                <Link to="/" className="nav-link hidden sm:inline">Dashboard</Link>
                <Link to="/meals" className="nav-link hidden sm:inline">Meals</Link>
                <Link to="/profile" className="nav-link hidden sm:inline">Profile</Link>
                <span className="muted hidden md:inline">{user.name || user.email}</span>
                <button onClick={() => { logout(); navigate('/login') }} className="nav-link">Log out</button>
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
      <main className="content-wrap">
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
