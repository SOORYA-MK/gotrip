import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { bookingAPI } from '../services/api'
import './BookingDetail.css'

export default function BookingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bookingAPI.getOne(id)
      .then(r => setBooking(r.data.data))
      .catch(() => navigate('/my-bookings'))
      .finally(() => setLoading(false))
  }, [id])

  const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '—'
  const fmtTime = (dt) => dt ? new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : ''
  const fmtDateTime = (dt) => dt ? new Date(dt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

  if (loading) return <div className="page-loader"><div className="spinner" /></div>
  if (!booking) return null

  const statusColors = {
    pending: '#f59e0b', confirmed: '#10b981', cancelled: '#f43f5e', completed: '#60a5fa',
  }

  return (
    <div className="bd-page">
      <div className="container">
        <div className="bd-header">
          <button className="back-btn" onClick={() => navigate('/my-bookings')}>← My Bookings</button>
          <div className="bd-title-area">
            <h1 className="bd-title">Booking Details</h1>
            <span className="bd-ref">Ref: {booking.booking_ref}</span>
          </div>
          <span className="bd-status" style={{ color: statusColors[booking.status] }}>
            ● {booking.status.toUpperCase()}
          </span>
        </div>

        <div className="bd-grid">
          {/* Main Info */}
          <div className="bd-main">
            <section className="bd-card">
              <h2>Journey</h2>
              <div className="bd-route">
                <div className="bd-city">
                  <span className="bd-time">{fmtTime(booking.departure_time)}</span>
                  <span className="bd-date">{fmtDate(booking.departure_time)}</span>
                  <span className="bd-city-name">{booking.source}</span>
                </div>
                <div className="bd-arrow">
                  <div className="bd-line" />
                  <span>{booking.travel_type === 'flight' ? '✈️' : booking.travel_type === 'bus' ? '🚌' : '🏖️'}</span>
                  <div className="bd-line" />
                </div>
                <div className="bd-city right">
                  <span className="bd-time">{fmtTime(booking.arrival_time)}</span>
                  <span className="bd-date">{fmtDate(booking.arrival_time)}</span>
                  <span className="bd-city-name">{booking.destination}</span>
                </div>
              </div>
              <div className="bd-tags">
                <span>🏢 {booking.airline_bus}</span>
                <span>🎫 {booking.flight_bus_number}</span>
                <span>🏷️ {booking.class_type}</span>
              </div>
            </section>

            {/* Passengers */}
            {booking.passengers?.length > 0 && (
              <section className="bd-card">
                <h2>Passengers</h2>
                <div className="passenger-list">
                  {booking.passengers.map((p, i) => (
                    <div key={i} className="passenger-row">
                      <div className="passenger-avatar">{(p.name || 'P').charAt(0).toUpperCase()}</div>
                      <div className="passenger-info">
                        <strong>{p.name || `Passenger ${i + 1}`}</strong>
                        <span>{p.age ? `Age ${p.age}` : ''}{p.gender ? ` · ${p.gender}` : ''}</span>
                      </div>
                      {p.id_type && <div className="passenger-id">{p.id_type.toUpperCase()}: {p.id_number || '—'}</div>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Amenities */}
            {booking.amenities?.length > 0 && (
              <section className="bd-card">
                <h2>Included Amenities</h2>
                <div className="amenities-grid">
                  {booking.amenities.map((a, i) => <span key={i} className="amenity-chip">✓ {a}</span>)}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="bd-sidebar">
            <div className="bd-summary">
              <h3>Payment Summary</h3>
              <div className="bd-sum-row"><span>Passengers</span><strong>{booking.passenger_count}</strong></div>
              <div className="bd-sum-row"><span>Travel Date</span><strong>{fmtDate(booking.travel_date)}</strong></div>
              <div className="bd-sum-row"><span>Booked On</span><strong>{fmtDateTime(booking.booking_date)}</strong></div>
              <div className="bd-divider" />
              <div className="bd-sum-row bd-total">
                <span>Total Amount</span>
                <strong>₹{Number(booking.total_amount).toLocaleString('en-IN')}</strong>
              </div>
              <div className="bd-sum-row">
                <span>Payment</span>
                <strong className={`pay-status-${booking.payment_status || 'pending'}`}>
                  {booking.payment_status ? booking.payment_status.toUpperCase() : 'PENDING'}
                </strong>
              </div>
              {booking.payment_status === 'success' && booking.paid_at && (
                <div className="bd-sum-row">
                  <span>Paid On</span>
                  <strong>{fmtDateTime(booking.paid_at)}</strong>
                </div>
              )}
            </div>

            {booking.status === 'pending' && (
              <button className="btn-pay-cta" onClick={() => navigate(`/payment/${booking.id}`)}>
                Complete Payment →
              </button>
            )}
            <button className="btn-back-list" onClick={() => navigate('/my-bookings')}>← Back to Bookings</button>
          </aside>
        </div>
      </div>
    </div>
  )
}
