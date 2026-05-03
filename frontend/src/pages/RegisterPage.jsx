import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { getErrorMsg } from '../utils/helpers'
import toast from 'react-hot-toast'
import './AuthPages.css'

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) { toast.error('Please fill required fields'); return }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      const res = await authAPI.register(form)
      login(res.data.token, res.data.user)
      toast.success(res.data.message)
      navigate('/dashboard')
    } catch (err) {
      toast.error(getErrorMsg(err))
    } finally {
      setLoading(false)
    }
  }

  const f = (field) => e => setForm(p => ({ ...p, [field]: e.target.value }))

  return (
    <div className="auth-page page-enter">
      <div className="auth-bg">
        <div className="auth-orb auth-orb-1" />
        <div className="auth-orb auth-orb-2" />
      </div>
      <div className="auth-container">
        <div className="auth-card">
          <Link to="/" className="auth-logo">✈ GoTrip</Link>
          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">Join millions of travelers on GoTrip</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input type="text" className="form-input" placeholder="Rahul Sharma" value={form.name} onChange={f('name')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input type="email" className="form-input" placeholder="you@example.com" value={form.email} onChange={f('email')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone (Optional)</label>
              <input type="tel" className="form-input" placeholder="+91 98765 43210" value={form.phone} onChange={f('phone')} />
            </div>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input type="password" className="form-input" placeholder="Minimum 6 characters" value={form.password} onChange={f('password')} required minLength={6} />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? <><span className="spinner" /> Creating account…</> : 'Create Account →'}
            </button>
          </form>

          <p className="auth-terms">
            By signing up, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
          </p>

          <p className="auth-footer">
            Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
          </p>
        </div>

        <div className="auth-visual">
          <div className="auth-visual-content">
            <div className="auth-perks">
              {[
                ['🎉', 'Free to Join', 'No hidden fees, no subscriptions'],
                ['🔒', 'Secure & Private', 'Your data is always protected'],
                ['⚡', 'Instant Booking', 'Confirm trips in seconds'],
                ['💸', 'Best Prices', 'Price match guarantee'],
              ].map(([icon, title, desc]) => (
                <div key={title} className="auth-perk">
                  <span className="perk-icon">{icon}</span>
                  <div>
                    <strong>{title}</strong>
                    <span>{desc}</span>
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
