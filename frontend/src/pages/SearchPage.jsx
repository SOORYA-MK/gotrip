import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { travelAPI } from '../services/api'
import TravelCard from '../components/TravelCard'
import './SearchPage.css'

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const [filters, setFilters] = useState({
    type: searchParams.get('type') || 'flight',
    source: searchParams.get('source') || '',
    destination: searchParams.get('destination') || '',
    date: searchParams.get('date') || '',
    min_price: '',
    max_price: '',
    sort: 'price_asc',
  })
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)

  useEffect(() => { doSearch() }, [filters.type, filters.sort])

  const doSearch = async () => {
    setLoading(true)
    try {
      const clean = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v))
      const res = await travelAPI.search(clean)
      const rows = res.data.data || []
      // Normalize Mongo _id to id so routing works
      const normalized = rows.map(l => ({ ...l, id: l.id || l._id }))
      setListings(normalized)
      setTotal(res.data.pagination.total)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const handleSearch = (e) => { e.preventDefault(); doSearch() }

  const update = (field) => (e) => setFilters(p => ({ ...p, [field]: e.target.value }))

  return (
    <div className="search-page page-enter">
      {/* Top bar */}
      <div className="search-topbar">
        <div className="container">
          <form className="search-topform" onSubmit={handleSearch}>
            <div className="tab-group">
              {['flight', 'bus', 'package'].map(t => (
                <button key={t} type="button"
                  className={`tab-btn ${filters.type === t ? 'active' : ''}`}
                  onClick={() => setFilters(p => ({ ...p, type: t }))}
                >
                  {t === 'flight' ? '✈️' : t === 'bus' ? '🚌' : '🏖️'} {t.charAt(0).toUpperCase() + t.slice(1)}s
                </button>
              ))}
            </div>

            <div className="topform-inputs">
              <input className="form-input" type="text" placeholder="From" value={filters.source} onChange={update('source')} />
              <span className="arrow-sep">→</span>
              <input className="form-input" type="text" placeholder="To" value={filters.destination} onChange={update('destination')} />
              <input
                className="form-input"
                type="date"
                value={filters.date}
                onChange={update('date')}
              />
              <button type="submit" className="btn btn-primary">🔍 Search</button>
            </div>
          </form>
        </div>
      </div>

      <div className="container search-body">
        {/* Sidebar filters */}
        <aside className="filters-sidebar">
          <h3 className="filter-heading">Filters</h3>

          <div className="filter-section">
            <label className="form-label">Sort By</label>
            <select className="form-input" value={filters.sort} onChange={update('sort')}>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="departure_asc">Earliest Departure</option>
              <option value="rating_desc">Highest Rated</option>
            </select>
          </div>

          <div className="filter-section">
            <label className="form-label">Min Price (₹)</label>
            <input className="form-input" type="number" placeholder="0" value={filters.min_price} onChange={update('min_price')} min="0" />
          </div>

          <div className="filter-section">
            <label className="form-label">Max Price (₹)</label>
            <input className="form-input" type="number" placeholder="100000" value={filters.max_price} onChange={update('max_price')} min="0" />
          </div>

          {filters.type === 'flight' && (
            <div className="filter-section">
              <label className="form-label">Class</label>
              <select className="form-input" value={filters.class_type || ''} onChange={update('class_type')}>
                <option value="">All Classes</option>
                <option value="economy">Economy</option>
                <option value="business">Business</option>
                <option value="first">First Class</option>
              </select>
            </div>
          )}

          <button className="btn btn-primary btn-full" onClick={doSearch}>Apply Filters</button>
          <button className="btn btn-ghost btn-full" onClick={() => setFilters({ type: filters.type, source: '', destination: '', date: '', min_price: '', max_price: '', sort: 'price_asc' })}>
            Clear All
          </button>
        </aside>

        {/* Results */}
        <div className="search-results">
          <div className="results-header">
            <p className="results-count">
              {loading ? 'Searching…' : `${total} option${total !== 1 ? 's' : ''} found`}
              {filters.destination && ` to ${filters.destination}`}
            </p>
          </div>

          {loading ? (
            <div className="results-grid">
              {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: '340px' }} />)}
            </div>
          ) : listings.length > 0 ? (
            <div className="results-grid">
              {listings.map(l => <TravelCard key={l.id} listing={l} />)}
            </div>
          ) : (
            <div className="empty-state">
              <div className="icon">🔍</div>
              <h3>No Results Found</h3>
              <p>Try adjusting your search filters or pick different dates.</p>
              <button className="btn btn-primary" onClick={() => setFilters(p => ({ ...p, source: '', destination: '', date: '' }))}>
                Clear Search
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
