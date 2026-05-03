import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { travelAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import './ListingDetail.css'

const typeIcon = { flight: '✈️', bus: '🚌', package: '🏖️' }
const classLabel = { economy: 'Economy', business: 'Business', first: 'First Class', sleeper: 'Sleeper', ac: 'AC', 'non-ac': 'Non-AC' }

export default function ListingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [count, setCount] = useState(1)

  useEffect(() => {
    travelAPI.getListing(id)
      .then(r => setListing(r.data.data))
      .catch(() => toast.error('Listing not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleBook = () => {
    if (!user) { navigate('/login'); return }
    navigate(`/booking/${id}`, { state: { listing, count } })
  }

  const duration = (dep, arr) => {
    const diff = Math.abs(new Date(arr) - new Date(dep)) / 36e5
    const h = Math.floor(diff), m = Math.round((diff - h) * 60)
    return `${h}h ${m}m`
  }

  const fmtTime = (dt) => new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
  const fmtDate = (dt) => new Date(dt).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

  if (loading) return <div className="page-loader"><div className="spinner" /></div>
  if (!listing) return <div className="detail-error"><h2>Listing not found</h2><button onClick={() => navigate(-1)}>Go back</button></div>

  const totalPrice = listing.price * count

  return (
    <div className="detail-page">
      <div className="detail-hero" style={{ backgroundImage: `url(${listing.image_url || 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1200'})` }}>
        <div className="detail-hero-overlay" />
        <div className="detail-hero-content container">
          <span className="detail-type-badge">{typeIcon[listing.type]} {listing.type}</span>
          <h1 className="detail-title">{listing.title}</h1>
          <div className="detail-meta">
            <span>⭐ {listing.rating}</span>
            <span>{listing.airline_bus}</span>
            <span className="detail-class-badge">{classLabel[listing.class_type]}</span>
          </div>
        </div>
      </div>

      <div className="container detail-body">
        <div className="detail-main">
          {/* Route Info */}
          <section className="detail-card">
            <h2>Journey Details</h2>
            <div className="route-display">
              <div className="route-city">
                <span className="route-time">{fmtTime(listing.departure_time)}</span>
                <span className="route-date">{fmtDate(listing.departure_time)}</span>
                <span className="route-name">{listing.source}</span>
              </div>
              <div className="route-middle">
                <div className="route-line">
                  <span className="route-plane">{typeIcon[listing.type]}</span>
                </div>
                <span className="route-duration">{duration(listing.departure_time, listing.arrival_time)}</span>
              </div>
              <div className="route-city">
                <span className="route-time">{fmtTime(listing.arrival_time)}</span>
                <span className="route-date">{fmtDate(listing.arrival_time)}</span>
                <span className="route-name">{listing.destination}</span>
              </div>
            </div>
            <div className="detail-tags">
              <span>🎫 {listing.flight_bus_number}</span>
              <span>💺 {listing.available_seats} seats left</span>
              <span>🏷️ {classLabel[listing.class_type]}</span>
            </div>
          </section>

          {/* Amenities */}
          {listing.amenities?.length > 0 && (
            <section className="detail-card">
              <h2>Included Amenities</h2>
              <div className="amenities-grid">
                {listing.amenities.map((a, i) => (
                  <div key={i} className="amenity-chip">✓ {a}</div>
                ))}
              </div>
            </section>
          )}

          {/* Policies */}
          <section className="detail-card">
            <h2>Booking Policies</h2>
            <ul className="policy-list">
              <li>✅ Free cancellation up to 24 hours before departure</li>
              <li>✅ Instant booking confirmation via email</li>
              <li>⚠️ Date changes subject to availability and fees</li>
              <li>⚠️ Valid ID required at check-in</li>
              <li>❌ No-show forfeits full fare</li>
            </ul>
          </section>
        </div>

        {/* Booking Sidebar */}
        <aside className="detail-sidebar">
          <div className="booking-box">
            <div className="booking-price">
              <span className="price-amount">₹{listing.price.toLocaleString('en-IN')}</span>
              <span className="price-per">/person</span>
            </div>

            <div className="count-control">
              <label>Passengers</label>
              <div className="count-input">
                <button onClick={() => setCount(c => Math.max(1, c - 1))} disabled={count <= 1}>−</button>
                <span>{count}</span>
                <button onClick={() => setCount(c => Math.min(listing.available_seats, c + 1))} disabled={count >= listing.available_seats}>+</button>
              </div>
            </div>

            {count > 1 && (
              <div className="total-row">
                <span>Total ({count} passengers)</span>
                <strong>₹{totalPrice.toLocaleString('en-IN')}</strong>
              </div>
            )}

            <button
              className="btn-book-now"
              onClick={handleBook}
              disabled={listing.available_seats === 0}
            >
              {listing.available_seats === 0 ? 'Sold Out' : 'Book Now →'}
            </button>

            <p className="booking-note">🔒 Secure booking · No hidden fees</p>
          </div>

          <div className="sidebar-info">
            <div className="info-row"><span>🏢</span><div><strong>Operator</strong><p>{listing.airline_bus}</p></div></div>
            <div className="info-row"><span>🎫</span><div><strong>Number</strong><p>{listing.flight_bus_number}</p></div></div>
            <div className="info-row"><span>⭐</span><div><strong>Rating</strong><p>{listing.rating}/5.0</p></div></div>
            <div className="info-row"><span>💺</span><div><strong>Available</strong><p>{listing.available_seats} seats</p></div></div>
          </div>
        </aside>
      </div>
    </div>
  )
}
