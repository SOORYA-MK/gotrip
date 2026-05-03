import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import './ProfilePage.css'

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth()
  const [tab, setTab] = useState('profile')
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })

  const handleProfileSave = async (e) => {
    e.preventDefault()
    if (!profile.name.trim()) { toast.error('Name is required'); return }
    setSaving(true)
    try {
      await authAPI.updateProfile(profile)
      updateUser(profile)
      toast.success('Profile updated successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return }
    if (pwForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setSaving(true)
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword })
      toast.success('Password changed successfully!')
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed')
    } finally {
      setSaving(false)
    }
  }

  const initials = (user?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-layout">
          {/* Sidebar */}
          <aside className="profile-sidebar">
            <div className="profile-avatar-card">
              <div className="profile-avatar">{initials}</div>
              <h2 className="profile-name">{user?.name}</h2>
              <p className="profile-email">{user?.email}</p>
              <span className={`profile-role ${user?.role}`}>{user?.role}</span>
            </div>

            <nav className="profile-nav">
              <button className={`pnav-btn ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>
                👤 Personal Info
              </button>
              <button className={`pnav-btn ${tab === 'security' ? 'active' : ''}`} onClick={() => setTab('security')}>
                🔒 Security
              </button>
              <button className="pnav-btn logout" onClick={logout}>
                🚪 Logout
              </button>
            </nav>
          </aside>

          {/* Main content */}
          <div className="profile-main">
            {tab === 'profile' && (
              <div className="profile-card">
                <h2 className="profile-section-title">Personal Information</h2>
                <p className="profile-section-sub">Update your name and contact details</p>

                <form onSubmit={handleProfileSave}>
                  <div className="pform-group">
                    <label>Full Name</label>
                    <input
                      className="pform-input"
                      value={profile.name}
                      onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                      placeholder="Your full name"
                      required
                    />
                  </div>
                  <div className="pform-group">
                    <label>Email Address</label>
                    <input className="pform-input disabled" value={user?.email} disabled />
                    <span className="pform-hint">Email cannot be changed</span>
                  </div>
                  <div className="pform-group">
                    <label>Phone Number</label>
                    <input
                      className="pform-input"
                      value={profile.phone}
                      onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="pform-group">
                    <label>Account Role</label>
                    <input className="pform-input disabled" value={user?.role} disabled />
                  </div>
                  <button type="submit" className="btn-save" disabled={saving}>
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </form>
              </div>
            )}

            {tab === 'security' && (
              <div className="profile-card">
                <h2 className="profile-section-title">Change Password</h2>
                <p className="profile-section-sub">Keep your account secure with a strong password</p>

                <form onSubmit={handlePasswordChange}>
                  <div className="pform-group">
                    <label>Current Password</label>
                    <input
                      className="pform-input"
                      type="password"
                      value={pwForm.currentPassword}
                      onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))}
                      placeholder="Enter current password"
                      required
                    />
                  </div>
                  <div className="pform-group">
                    <label>New Password</label>
                    <input
                      className="pform-input"
                      type="password"
                      value={pwForm.newPassword}
                      onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))}
                      placeholder="At least 6 characters"
                      required
                    />
                  </div>
                  <div className="pform-group">
                    <label>Confirm New Password</label>
                    <input
                      className="pform-input"
                      type="password"
                      value={pwForm.confirmPassword}
                      onChange={e => setPwForm(p => ({ ...p, confirmPassword: e.target.value }))}
                      placeholder="Repeat new password"
                      required
                    />
                  </div>
                  {pwForm.newPassword && pwForm.confirmPassword && (
                    <div className={`pw-match ${pwForm.newPassword === pwForm.confirmPassword ? 'ok' : 'fail'}`}>
                      {pwForm.newPassword === pwForm.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                    </div>
                  )}
                  <button type="submit" className="btn-save" disabled={saving}>
                    {saving ? 'Updating…' : 'Update Password'}
                  </button>
                </form>

                <div className="security-tips">
                  <h3>Password Tips</h3>
                  <ul>
                    <li>Use at least 8 characters</li>
                    <li>Include uppercase and lowercase letters</li>
                    <li>Add numbers and special characters</li>
                    <li>Don't reuse passwords from other sites</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
