import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { bookingAPI, travelAPI } from '../services/api'
import './Dashboard.css'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [featured, setFeatured] = useState({ flights: [], buses: [], packages: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      bookingAPI.getAll({ limit: 5 }),
      travelAPI.getFeatured(),
    ]).then(([bRes, fRes]) => {
      setBookings(bRes.data.data || [])
      setFeatured(fRes.data.data || { flights: [], buses: [], packages: [] })
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const confirmed = bookings.filter(b => b.status === 'confirmed').length
  const pending = bookings.filter(b => b.status === 'pending').length
  const totalSpent = bookings.filter(b => b.status === 'confirmed').reduce((s, b) => s + Number(b.total_amount), 0)

  const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  if (loading) return <div className="page-loader"><div className="spinner" /></div>

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Hero greeting */}
        <div className="dash-hero">
          <div className="dash-greeting">
            <span className="dash-wave">👋</span>
            <div>
              <h1 className="dash-hello">{getGreeting()}, {user?.name?.split(' ')[0]}!</h1>
              <p className="dash-tagline">Ready for your next adventure?</p>
            </div>
          </div>
          <button className="btn-search-trip" onClick={() => navigate('/search')}>
            🔍 Search Trips
          </button>
        </div>

        {/* Stats */}
        <div className="dash-stats">
          <div className="stat-card">
            <div className="stat-icon trips">✈️</div>
            <div className="stat-info">
              <span className="stat-value">{bookings.length}</span>
              <span className="stat-label">Total Trips</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon confirmed">✅</div>
            <div className="stat-info">
              <span className="stat-value">{confirmed}</span>
              <span className="stat-label">Confirmed</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pending">⏳</div>
            <div className="stat-info">
              <span className="stat-value">{pending}</span>
              <span className="stat-label">Pending</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon spent">💰</div>
            <div className="stat-info">
              <span className="stat-value">₹{totalSpent.toLocaleString('en-IN')}</span>
              <span className="stat-label">Total Spent</span>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="quick-actions">
          <h2 className="section-title">Quick Actions</h2>
          <div className="actions-grid">
            {[
              { icon: '✈️', label: 'Book Flight', to: '/search?type=flight', color: '#3b82f6' },
              { icon: '🚌', label: 'Book Bus', to: '/search?type=bus', color: '#10b981' },
              { icon: '🏖️', label: 'Packages', to: '/search?type=package', color: '#f59e0b' },
              { icon: '📋', label: 'My Bookings', to: '/my-bookings', color: '#8b5cf6' },
              { icon: '👤', label: 'Profile', to: '/profile', color: '#ec4899' },
            ].map(a => (
              <button key={a.label} className="action-btn" onClick={() => navigate(a.to)} style={{ '--accent-c': a.color }}>
                <span className="action-icon">{a.icon}</span>
                <span>{a.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="dash-grid">
          {/* Recent Bookings */}
          <div>
            <div className="section-header">
              <h2 className="section-title">Recent Bookings</h2>
              <button className="view-all-btn" onClick={() => navigate('/my-bookings')}>View all →</button>
            </div>
            {bookings.length === 0 ? (
              <div className="dash-empty">
                <p>No bookings yet. Start your journey!</p>
                <button onClick={() => navigate('/search')}>Explore Trips</button>
              </div>
            ) : (
              <div className="recent-bookings">
                {bookings.slice(0, 4).map(b => (
                  <div key={b.id} className="recent-booking-row" onClick={() => navigate(`/booking/detail/${b.id}`)}>
                    <div className="rb-icon">{b.travel_type === 'flight' ? '✈️' : b.travel_type === 'bus' ? '🚌' : '🏖️'}</div>
                    <div className="rb-info">
                      <strong>{b.source} → {b.destination}</strong>
                      <span>{b.booking_ref} · {b.airline_bus}</span>
                    </div>
                    <div className="rb-right">
                      <span className={`rb-status status-${b.status}`}>{b.status}</span>
                      <span className="rb-amount">₹{Number(b.total_amount).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Featured Flights */}
          <div>
            <div className="section-header">
              <h2 className="section-title">Featured Flights</h2>
              <button className="view-all-btn" onClick={() => navigate('/search?type=flight')}>See all →</button>
            </div>
            <div className="featured-list">
              {(featured.flights || []).slice(0, 3).map(f => (
                <div key={f.id} className="featured-item" onClick={() => navigate(`/listing/${f.id}`)}>
                  <div className="fi-route">{f.source} → {f.destination}</div>
                  <div className="fi-meta">
                    <span>{f.airline_bus}</span>
                    <strong className="fi-price">₹{Number(f.price).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
