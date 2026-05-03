import { useState, useEffect } from 'react'
import { adminAPI, bookingAPI } from '../services/api'
import toast from 'react-hot-toast'
import './AdminPage.css'

export default function AdminPage() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [bookings, setBookings] = useState([])
  const [tab, setTab] = useState('dashboard')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      adminAPI.getDashboard(),
      adminAPI.getUsers(),
      bookingAPI.adminGetAll(),
    ]).then(([dRes, uRes, bRes]) => {
      setStats(dRes.data.data)
      setUsers(uRes.data.data || [])
      setBookings(bRes.data.data || [])
    }).catch(() => toast.error('Failed to load admin data'))
    .finally(() => setLoading(false))
  }, [])

  const toggleUserStatus = async (id, currentStatus) => {
    try {
      await adminAPI.updateUser(id, { is_active: !currentStatus })
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: !currentStatus } : u))
      toast.success('User status updated')
    } catch {
      toast.error('Failed to update user')
    }
  }

  const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

  if (loading) return <div className="page-loader"><div className="spinner" /></div>

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <div>
            <h1 className="admin-title">Admin Dashboard</h1>
            <p className="admin-sub">Manage bookings, users and revenue</p>
          </div>
          <span className="admin-badge">🛡️ Admin</span>
        </div>

        {/* Tab navigation */}
        <div className="admin-tabs">
          {[
            { id: 'dashboard', label: '📊 Overview' },
            { id: 'bookings', label: '🗓️ Bookings' },
            { id: 'users', label: '👥 Users' },
          ].map(t => (
            <button key={t.id} className={`admin-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Dashboard Overview */}
        {tab === 'dashboard' && stats && (
          <div>
            <div className="admin-stats-grid">
              {[
                { label: 'Total Users', value: stats.stats.totalUsers, icon: '👥', color: '#3b82f6' },
                { label: 'Total Bookings', value: stats.stats.totalBookings, icon: '🗓️', color: '#10b981' },
                { label: 'Confirmed', value: stats.stats.confirmedBookings, icon: '✅', color: '#22c55e' },
                { label: 'Pending', value: stats.stats.pendingBookings, icon: '⏳', color: '#f59e0b' },
                { label: 'Revenue', value: `₹${Number(stats.stats.totalRevenue).toLocaleString('en-IN')}`, icon: '💰', color: '#8b5cf6', wide: true },
              ].map(s => (
                <div key={s.label} className={`admin-stat-card ${s.wide ? 'wide' : ''}`} style={{ '--c': s.color }}>
                  <span className="astat-icon">{s.icon}</span>
                  <div>
                    <span className="astat-value">{s.value}</span>
                    <span className="astat-label">{s.label}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Revenue by type */}
            {stats.revenueByType?.length > 0 && (
              <div className="admin-card">
                <h2>Revenue by Travel Type</h2>
                <div className="rev-grid">
                  {stats.revenueByType.map(r => (
                    <div key={r.travel_type} className="rev-item">
                      <span className="rev-type">
                        {r.travel_type === 'flight' ? '✈️' : r.travel_type === 'bus' ? '🚌' : '🏖️'}
                        {r.travel_type}
                      </span>
                      <span className="rev-count">{r.bookings} bookings</span>
                      <span className="rev-amount">₹{Number(r.revenue || 0).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent bookings */}
            {stats.recentBookings?.length > 0 && (
              <div className="admin-card">
                <h2>Recent Bookings</h2>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr><th>Ref</th><th>User</th><th>Route</th><th>Amount</th><th>Status</th><th>Date</th></tr>
                    </thead>
                    <tbody>
                      {stats.recentBookings.slice(0, 10).map(b => (
                        <tr key={b.id}>
                          <td><code>{b.booking_ref}</code></td>
                          <td>{b.user_name}</td>
                          <td>{b.source} → {b.destination}</td>
                          <td>₹{Number(b.total_amount).toLocaleString('en-IN')}</td>
                          <td><span className={`status-pill status-${b.status}`}>{b.status}</span></td>
                          <td>{fmtDate(b.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* All Bookings */}
        {tab === 'bookings' && (
          <div className="admin-card">
            <div className="admin-card-header">
              <h2>All Bookings ({bookings.length})</h2>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Ref</th><th>User</th><th>Route</th><th>Type</th><th>Amount</th><th>Status</th><th>Payment</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.id}>
                      <td><code>{b.booking_ref}</code></td>
                      <td>
                        <div className="user-cell">
                          <strong>{b.user_name}</strong>
                          <span>{b.user_email}</span>
                        </div>
                      </td>
                      <td>{b.source} → {b.destination}</td>
                      <td><span className="type-pill">{b.travel_type}</span></td>
                      <td>₹{Number(b.total_amount).toLocaleString('en-IN')}</td>
                      <td><span className={`status-pill status-${b.status}`}>{b.status}</span></td>
                      <td><span className={`status-pill pay-${b.payment_status || 'pending'}`}>{b.payment_status || 'pending'}</span></td>
                      <td>{fmtDate(b.booking_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div className="admin-card">
            <div className="admin-card-header">
              <h2>All Users ({users.length})</h2>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Joined</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>#{u.id}</td>
                      <td>
                        <div className="user-avatar-cell">
                          <div className="mini-avatar">{(u.name || 'U')[0].toUpperCase()}</div>
                          <strong>{u.name}</strong>
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td>{u.phone || '—'}</td>
                      <td><span className={`role-pill ${u.role}`}>{u.role}</span></td>
                      <td>
                        <span className={`status-pill ${u.is_active ? 'status-confirmed' : 'status-cancelled'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{fmtDate(u.created_at)}</td>
                      <td>
                        {u.role !== 'admin' && (
                          <button className={`toggle-btn ${u.is_active ? 'deactivate' : 'activate'}`}
                            onClick={() => toggleUserStatus(u.id, u.is_active)}>
                            {u.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
