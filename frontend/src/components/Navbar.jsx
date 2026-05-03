import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getInitials } from '../utils/helpers'
import toast from 'react-hot-toast'
import './Navbar.css'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => { setMenuOpen(false); setDropdownOpen(false) }, [location])

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">✈</span>
          <span className="logo-text">Go<span className="logo-accent">Trip</span></span>
        </Link>

        {/* Desktop Nav */}
        <div className="navbar-links">
          <Link to="/search?type=flight" className="nav-link">Flights</Link>
          <Link to="/search?type=bus" className="nav-link">Buses</Link>
          <Link to="/search?type=package" className="nav-link">Packages</Link>
          {isAdmin && <Link to="/admin" className="nav-link nav-link-admin">Admin</Link>}
        </div>

        {/* Auth area */}
        <div className="navbar-auth">
          {user ? (
            <div className="user-menu" onClick={() => setDropdownOpen(!dropdownOpen)}>
              <div className="user-avatar">{getInitials(user.name)}</div>
              <span className="user-name">{user.name.split(' ')[0]}</span>
              <span className="chevron">▾</span>

              {dropdownOpen && (
                <div className="dropdown">
                  <div className="dropdown-header">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <div className="dropdown-divider" />
                  <Link to="/dashboard" className="dropdown-item">📊 Dashboard</Link>
                  <Link to="/my-bookings" className="dropdown-item">🎫 My Bookings</Link>
                  <Link to="/profile" className="dropdown-item">👤 Profile</Link>
                  {isAdmin && <Link to="/admin" className="dropdown-item">⚙️ Admin Panel</Link>}
                  <div className="dropdown-divider" />
                  <button onClick={handleLogout} className="dropdown-item dropdown-logout">🚪 Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            <span className={menuOpen ? 'open' : ''}></span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <Link to="/search?type=flight" className="mobile-link">✈️ Flights</Link>
          <Link to="/search?type=bus" className="mobile-link">🚌 Buses</Link>
          <Link to="/search?type=package" className="mobile-link">🏖️ Packages</Link>
          {user ? (
            <>
              <Link to="/dashboard" className="mobile-link">📊 Dashboard</Link>
              <Link to="/my-bookings" className="mobile-link">🎫 My Bookings</Link>
              <Link to="/profile" className="mobile-link">👤 Profile</Link>
              {isAdmin && <Link to="/admin" className="mobile-link">⚙️ Admin</Link>}
              <button onClick={handleLogout} className="mobile-link mobile-logout">🚪 Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="mobile-link">Login</Link>
              <Link to="/register" className="mobile-link">Sign Up Free</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
