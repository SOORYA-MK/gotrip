import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { bookingAPI } from '../services/api'
import toast from 'react-hot-toast'
import './MyBookings.css'

const STATUS_COLORS = {
  pending: { bg: 'rgba(245,158,11,.15)', border: 'rgba(245,158,11,.3)', color: '#f59e0b' },
  confirmed: { bg: 'rgba(16,185,129,.15)', border: 'rgba(16,185,129,.3)', color: '#10b981' },
  cancelled: { bg: 'rgba(244,63,94,.1)', border: 'rgba(244,63,94,.25)', color: '#f43f5e' },
  completed: { bg: 'rgba(59,130,246,.1)', border: 'rgba(59,130,246,.25)', color: '#60a5fa' },
}

const TYPE_ICONS = { flight: '✈️', bus: '🚌', package: '🏖️' }

export default function MyBookings() {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [cancelling, setCancelling] = useState(null)

  const fetchBookings = () => {
    const params = filter !== 'all' ? { status: filter } : {}
    bookingAPI.getAll(params)
      .then(r => setBookings(r.data.data))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { setLoading(true); fetchBookings() }, [filter])

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking? This action cannot be undone.')) return
    setCancelling(id)
    try {
      await bookingAPI.cancel(id)
      toast.success('Booking cancelled. Refund initiated.')
      fetchBookings()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed')
    } finally {
      setCancelling(null)
    }
  }

  const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
  const fmtTime = (dt) => dt ? new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : ''

  return (
    <div className="bookings-page">
      <div className="container">
        <div className="bookings-header">
          <div>
            <h1 className="page-title">My Bookings</h1>
            <p className="page-subtitle">{bookings.length} trip{bookings.length !== 1 ? 's' : ''} found</p>
          </div>
          <button className="btn-new-trip" onClick={() => navigate('/search')}>+ New Trip</button>
        </div>

        {/* Filters */}
        <div className="filter-tabs">
          {['all', 'pending', 'confirmed', 'cancelled', 'completed'].map(f => (
            <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner" /></div>
        ) : bookings.length === 0 ? (
          <div className="empty-bookings">
            <div className="empty-icon">🗺️</div>
            <h2>No bookings found</h2>
            <p>Start your adventure by booking a trip!</p>
            <button className="btn-explore" onClick={() => navigate('/search')}>Explore Trips</button>
          </div>
        ) : (
          <div className="bookings-list">
            {bookings.map(b => {
              const style = STATUS_COLORS[b.status] || STATUS_COLORS.pending
              return (
                <div key={b.id} className="booking-card">
                  <div className="booking-card-header">
                    <div className="booking-type-badge">
                      {TYPE_ICONS[b.travel_type]} {b.travel_type}
                    </div>
                    <span className="booking-status" style={{ background: style.bg, border: `1px solid ${style.border}`, color: style.color }}>
                      {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                    </span>
                  </div>

                  <div className="booking-card-body">
                    <div className="booking-route">
                      <div className="route-point">
                        <span className="route-time">{fmtTime(b.departure_time)}</span>
                        <span className="route-city">{b.source}</span>
                      </div>
                      <div className="route-connector">
                        <div className="connector-line" />
                        <span className="connector-icon">{TYPE_ICONS[b.travel_type]}</span>
                        <div className="connector-line" />
                      </div>
                      <div className="route-point right">
                        <span className="route-time">{fmtTime(b.arrival_time)}</span>
                        <span className="route-city">{b.destination}</span>
                      </div>
                    </div>

                    <div className="booking-info-grid">
                      <div className="booking-info-item">
                        <span>Booking Ref</span>
                        <strong>{b.booking_ref}</strong>
                      </div>
                      <div className="booking-info-item">
                        <span>Travel Date</span>
                        <strong>{fmtDate(b.travel_date)}</strong>
                      </div>
                      <div className="booking-info-item">
                        <span>Passengers</span>
                        <strong>{b.passenger_count}</strong>
                      </div>
                      <div className="booking-info-item">
                        <span>Amount</span>
                        <strong className="amount-val">₹{Number(b.total_amount).toLocaleString('en-IN')}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="booking-card-footer">
                    <span className="booking-operator">{b.airline_bus} · {b.flight_bus_number}</span>
                    <div className="booking-actions">
                      {b.status === 'pending' && (
                        <button className="btn-pay-now" onClick={() => navigate(`/payment/${b.id}`)}>Pay Now</button>
                      )}
                      <button className="btn-view" onClick={() => navigate(`/booking/detail/${b.id}`)}>View Details</button>
                      {(b.status === 'pending' || b.status === 'confirmed') && (
                        <button className="btn-cancel" onClick={() => handleCancel(b.id)} disabled={cancelling === b.id}>
                          {cancelling === b.id ? '…' : 'Cancel'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
