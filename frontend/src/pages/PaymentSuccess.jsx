import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { bookingAPI } from '../services/api'
import './PaymentSuccess.css'

export default function PaymentSuccess() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(location.state?.paymentData?.booking || null)

  useEffect(() => {
    if (!booking) {
      bookingAPI.getOne(id).then(r => setBooking(r.data.data)).catch(() => {})
    }
  }, [id])

  const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const fmtTime = (dt) => dt ? new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : ''

  return (
    <div className="success-page">
      <div className="success-container">
        {/* Confetti dots */}
        <div className="confetti-area">
          {[...Array(20)].map((_, i) => <div key={i} className="confetti-dot" style={{ '--i': i }} />)}
        </div>

        <div className="success-card">
          <div className="success-checkmark">
            <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="25" fill="none" /><path fill="none" d="M14 27l9 9 15-15" /></svg>
          </div>

          <h1 className="success-title">Booking Confirmed!</h1>
          <p className="success-subtitle">Your journey is booked. Have a wonderful trip! 🎉</p>

          <div className="booking-ticket">
            <div className="ticket-header">
              <span className="ticket-ref">Booking Ref: <strong>{location.state?.paymentData?.booking_ref || booking?.booking_ref || `GT${id}`}</strong></span>
              <span className="ticket-status">✅ Confirmed</span>
            </div>

            {booking && (
              <>
                <div className="ticket-route">
                  <div className="ticket-city">
                    <span className="ticket-time">{fmtTime(booking.departure_time)}</span>
                    <span className="ticket-city-name">{booking.source}</span>
                  </div>
                  <div className="ticket-center">
                    <div className="ticket-line" />
                    <span className="ticket-type">
                      {booking.travel_type === 'flight' ? '✈️' : booking.travel_type === 'bus' ? '🚌' : '🏖️'}
                    </span>
                    <div className="ticket-line" />
                  </div>
                  <div className="ticket-city">
                    <span className="ticket-time">{fmtTime(booking.arrival_time)}</span>
                    <span className="ticket-city-name">{booking.destination}</span>
                  </div>
                </div>

                <div className="ticket-details">
                  <div className="ticket-detail-item"><span>Date</span><strong>{fmtDate(booking.departure_time)}</strong></div>
                  <div className="ticket-detail-item"><span>Operator</span><strong>{booking.airline_bus}</strong></div>
                  <div className="ticket-detail-item"><span>Number</span><strong>{booking.flight_bus_number}</strong></div>
                  <div className="ticket-detail-item"><span>Amount Paid</span><strong className="paid-amount">₹{Number(booking.total_amount).toLocaleString('en-IN')}</strong></div>
                </div>
              </>
            )}

            {!booking && (
              <div className="ticket-placeholder">
                <p>Payment ID: <strong>{location.state?.paymentData?.payment_id || '—'}</strong></p>
                <p>Amount: <strong>₹{Number(location.state?.paymentData?.amount || 0).toLocaleString('en-IN')}</strong></p>
              </div>
            )}
          </div>

          <div className="success-note">
            📧 A confirmation email has been sent to your registered email address.
          </div>

          <div className="success-actions">
            <button className="btn-primary" onClick={() => navigate('/my-bookings')}>View My Bookings</button>
            <button className="btn-secondary" onClick={() => navigate('/')}>Back to Home</button>
          </div>
        </div>
      </div>
    </div>
  )
}
