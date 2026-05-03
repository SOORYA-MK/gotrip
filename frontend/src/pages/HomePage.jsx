import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { travelAPI } from '../services/api'
import TravelCard from '../components/TravelCard'
import './HomePage.css'

const DESTINATIONS = [
  { name: 'Goa', emoji: '🏖️', tag: 'Beach Paradise' },
  { name: 'Kerala', emoji: '🌴', tag: 'God\'s Own Country' },
  { name: 'Rajasthan', emoji: '🏰', tag: 'Royal Heritage' },
  { name: 'Himachal', emoji: '🏔️', tag: 'Mountain Escape' },
  { name: 'Mumbai', emoji: '🌆', tag: 'City of Dreams' },
  { name: 'Delhi', emoji: '🕌', tag: 'Historic Capital' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('flight')
  const [searchForm, setSearchForm] = useState({ source: '', destination: '', date: '' })
  const [featured, setFeatured] = useState({ flights: [], buses: [], packages: [] })
  const [loadingFeatured, setLoadingFeatured] = useState(true)

  useEffect(() => {
    travelAPI.getFeatured()
      .then(res => setFeatured(res.data.data))
      .catch(console.error)
      .finally(() => setLoadingFeatured(false))
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams({
      type: activeTab,
      ...Object.fromEntries(Object.entries(searchForm).filter(([_, v]) => v)),
    })
    navigate(`/search?${params}`)
  }

  const featuredItems = {
    flight: featured.flights,
    bus: featured.buses,
    package: featured.packages,
  }[activeTab] || []

  return (
    <div className="home-page page-enter">
      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
          <div className="hero-orb hero-orb-3" />
          <div className="hero-grid" />
        </div>

        <div className="container hero-content">
          <div className="hero-badge">
            <span>🌍</span> India's Fastest Travel Booking Platform
          </div>
          <h1 className="hero-title">
            Travel the World,<br />
            <span className="gradient-text">One Booking Away</span>
          </h1>
          <p className="hero-subtitle">
            Discover flights, buses & holiday packages at unbeatable prices. 
            Seamless booking, instant confirmation.
          </p>

          {/* Search Box */}
          <div className="search-box">
            <div className="search-tabs">
              {['flight', 'bus', 'package'].map(tab => (
                <button
                  key={tab}
                  className={`search-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === 'flight' ? '✈️' : tab === 'bus' ? '🚌' : '🏖️'}
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}s
                </button>
              ))}
            </div>

            <form className="search-form" onSubmit={handleSearch}>
              <div className="search-field">
                <label>From</label>
                <input
                  type="text"
                  placeholder="City or Airport"
                  value={searchForm.source}
                  onChange={e => setSearchForm(p => ({ ...p, source: e.target.value }))}
                  className="form-input"
                />
              </div>

              <div className="search-swap" onClick={() => setSearchForm(p => ({ ...p, source: p.destination, destination: p.source }))}>
                ⇄
              </div>

              <div className="search-field">
                <label>To</label>
                <input
                  type="text"
                  placeholder="City or Airport"
                  value={searchForm.destination}
                  onChange={e => setSearchForm(p => ({ ...p, destination: e.target.value }))}
                  className="form-input"
                />
              </div>

              <div className="search-field">
                <label>Departure Date</label>
                <input
                  type="date"
                  value={searchForm.date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => setSearchForm(p => ({ ...p, date: e.target.value }))}
                  className="form-input"
                />
              </div>

              <button type="submit" className="btn btn-primary search-btn">
                🔍 Search
              </button>
            </form>
          </div>

          {/* Hero stats */}
          <div className="hero-stats">
            {[['2M+', 'Happy Travelers'], ['500+', 'Destinations'], ['₹50Cr+', 'Saved by Users'], ['4.8★', 'App Rating']].map(([num, label]) => (
              <div key={label} className="hero-stat">
                <span className="hero-stat-num">{num}</span>
                <span className="hero-stat-label">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── POPULAR DESTINATIONS ── */}
      <section className="section-gap">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-eyebrow">Explore India</p>
              <h2 className="section-title">Popular Destinations</h2>
            </div>
            <button onClick={() => navigate('/search')} className="btn btn-outline btn-sm">
              View All →
            </button>
          </div>

          <div className="destinations-grid">
            {DESTINATIONS.map(dest => (
              <button
                key={dest.name}
                className="destination-card"
                onClick={() => navigate(`/search?destination=${dest.name}&type=${activeTab}`)}
              >
                <div className="dest-emoji">{dest.emoji}</div>
                <div className="dest-info">
                  <strong>{dest.name}</strong>
                  <span>{dest.tag}</span>
                </div>
                <span className="dest-arrow">→</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED LISTINGS ── */}
      <section className="section-gap featured-section">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-eyebrow">Top Picks</p>
              <h2 className="section-title">Featured Travel Options</h2>
            </div>
            <div className="featured-tabs">
              {[['flight', '✈️'], ['bus', '🚌'], ['package', '🏖️']].map(([tab, icon]) => (
                <button
                  key={tab}
                  className={`featured-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {icon} {tab.charAt(0).toUpperCase() + tab.slice(1)}s
                </button>
              ))}
            </div>
          </div>

          {loadingFeatured ? (
            <div className="grid-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: '360px' }} />
              ))}
            </div>
          ) : featuredItems.length > 0 ? (
            <div className="grid-4">
              {featuredItems.map(listing => (
                <TravelCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="icon">🔍</div>
              <h3>No listings yet</h3>
              <p>Check back soon for amazing deals!</p>
            </div>
          )}

          <div className="view-all-btn">
            <button
              className="btn btn-outline btn-lg"
              onClick={() => navigate(`/search?type=${activeTab}`)}
            >
              View All {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}s →
            </button>
          </div>
        </div>
      </section>

      {/* ── WHY GOTRIP ── */}
      <section className="section-gap why-section">
        <div className="container">
          <div className="section-header center">
            <div>
              <p className="section-eyebrow">Why GoTrip</p>
              <h2 className="section-title">Travel Smarter, Not Harder</h2>
            </div>
          </div>

          <div className="grid-4">
            {[
              { icon: '⚡', title: 'Instant Booking', desc: 'Confirm your seat in under 60 seconds with our lightning-fast checkout.' },
              { icon: '🛡️', title: 'Secure Payments', desc: 'Bank-grade encryption on every transaction. Your money is always safe.' },
              { icon: '💰', title: 'Best Price Guarantee', desc: 'Find a lower price elsewhere? We\'ll match it or refund the difference.' },
              { icon: '🎧', title: '24/7 Support', desc: 'Our travel experts are available round-the-clock to assist you anytime.' },
            ].map(f => (
              <div key={f.title} className="feature-card card">
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-orb" />
            <div className="cta-content">
              <h2>Ready for Your Next Adventure?</h2>
              <p>Join over 2 million travelers who trust GoTrip for seamless journeys.</p>
              <div className="cta-buttons">
                <button className="btn btn-primary btn-lg" onClick={() => navigate('/register')}>
                  Get Started Free →
                </button>
                <button className="btn btn-outline btn-lg" onClick={() => navigate('/search')}>
                  Explore Deals
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
