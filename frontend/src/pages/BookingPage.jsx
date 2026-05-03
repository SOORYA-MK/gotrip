import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { travelAPI, bookingAPI } from '../services/api'
import toast from 'react-hot-toast'
import './BookingPage.css'

export default function BookingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const [listing, setListing] = useState(location.state?.listing || null)
  const [passengerCount, setPassengerCount] = useState(location.state?.count || 1)
  const [loading, setLoading] = useState(!listing)
  const [submitting, setSubmitting] = useState(false)
  const [travelDate, setTravelDate] = useState('')
  const [passengers, setPassengers] = useState([{ name: '', age: '', gender: 'male', id_type: 'aadhaar', id_number: '' }])

  useEffect(() => {
    if (!listing) {
      travelAPI.getListing(id)
        .then(r => setListing(r.data.data))
        .catch(() => { toast.error('Listing not found'); navigate('/search') })
        .finally(() => setLoading(false))
    }
  }, [id])

  // Sync passengers array with count
  useEffect(() => {
    setPassengers(prev => {
      const arr = [...prev]
      while (arr.length < passengerCount) arr.push({ name: '', age: '', gender: 'male', id_type: 'aadhaar', id_number: '' })
      return arr.slice(0, passengerCount)
    })
  }, [passengerCount])

  const updatePassenger = (idx, field, val) => {
    setPassengers(prev => prev.map((p, i) => i === idx ? { ...p, [field]: val } : p))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!travelDate) { toast.error('Please select a travel date'); return }
    for (let i = 0; i < passengers.length; i++) {
      if (!passengers[i].name.trim()) { toast.error(`Passenger ${i + 1} name is required`); return }
    }

    setSubmitting(true)
    try {
      const res = await bookingAPI.create({
        // MongoDB: listing_id must be an ObjectId string, not a number
        listing_id: listing?._id || listing?.id || id,
        passenger_count: passengerCount,
        passengers,
        travel_date: travelDate,
        notes: '',
      })
      toast.success('Booking created! Proceed to payment.')
      navigate(`/payment/${res.data.data.booking_id}`, { state: { bookingData: res.data.data } })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const minDate = new Date().toISOString().split('T')[0]

  if (loading) return <div className="page-loader"><div className="spinner" /></div>
  if (!listing) return null

  const total = listing.price * passengerCount

  return (
    <div className="booking-page">
      <div className="container">
        <div className="booking-header">
          <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
          <div>
            <h1 className="booking-title">Complete Your Booking</h1>
            <p className="booking-subtitle">{listing.title}</p>
          </div>
        </div>

        <div className="booking-layout">
          <form className="booking-form" onSubmit={handleSubmit}>
            {/* Trip Info */}
            <section className="form-card">
              <h2>Trip Information</h2>
              <div className="trip-summary-row">
                <div className="trip-loc"><span className="trip-city">{listing.source}</span><span className="trip-arrow">→</span><span className="trip-city">{listing.destination}</span></div>
                <div className="trip-meta">
                  <span>🚀 {listing.airline_bus}</span>
                  <span>🎫 {listing.flight_bus_number}</span>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Travel Date *</label>
                  <input type="date" value={travelDate} onChange={e => setTravelDate(e.target.value)} min={minDate} required className="form-input" />
                </div>
                <div className="form-group">
                  <label>Passengers</label>
                  <div className="count-input-sm">
                    <button type="button" onClick={() => setPassengerCount(c => Math.max(1, c-1))} disabled={passengerCount <= 1}>−</button>
                    <span>{passengerCount}</span>
                    <button type="button" onClick={() => setPassengerCount(c => Math.min(listing.available_seats, c+1))} disabled={passengerCount >= listing.available_seats}>+</button>
                  </div>
                </div>
              </div>
            </section>

            {/* Passenger Details */}
            {passengers.map((p, i) => (
              <section className="form-card" key={i}>
                <h2>Passenger {i + 1} {i === 0 && <span className="primary-tag">Primary</span>}</h2>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input className="form-input" placeholder="As per ID" value={p.name} onChange={e => updatePassenger(i, 'name', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Age</label>
                    <input className="form-input" type="number" placeholder="25" min="1" max="120" value={p.age} onChange={e => updatePassenger(i, 'age', e.target.value)} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Gender</label>
                    <select className="form-input" value={p.gender} onChange={e => updatePassenger(i, 'gender', e.target.value)}>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>ID Type</label>
                    <select className="form-input" value={p.id_type} onChange={e => updatePassenger(i, 'id_type', e.target.value)}>
                      <option value="aadhaar">Aadhaar</option>
                      <option value="passport">Passport</option>
                      <option value="pan">PAN Card</option>
                      <option value="voter">Voter ID</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>ID Number</label>
                    <input className="form-input" placeholder="Enter ID number" value={p.id_number} onChange={e => updatePassenger(i, 'id_number', e.target.value)} />
                  </div>
                </div>
              </section>
            ))}

            <button type="submit" className="btn-proceed" disabled={submitting}>
              {submitting ? <><span className="btn-spinner" /> Processing…</> : `Proceed to Payment →`}
            </button>
          </form>

          {/* Summary */}
          <aside className="booking-summary">
            <div className="summary-card">
              <h3>Booking Summary</h3>
              <div className="summary-item"><span>{listing.title}</span></div>
              <div className="summary-row"><span>Price per person</span><strong>₹{listing.price.toLocaleString('en-IN')}</strong></div>
              <div className="summary-row"><span>Passengers</span><strong>× {passengerCount}</strong></div>
              <div className="summary-divider" />
              <div className="summary-row summary-total">
                <span>Total Amount</span>
                <strong className="total-price">₹{total.toLocaleString('en-IN')}</strong>
              </div>
              <div className="summary-row"><span>Taxes & Fees</span><strong>Included</strong></div>
              <div className="summary-badges">
                <span>✅ Instant Confirmation</span>
                <span>🔒 Secure Checkout</span>
                <span>↩️ Free Cancellation (24h)</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
