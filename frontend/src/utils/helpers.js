// Format currency in INR
export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

// Format date
export const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A'
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

// Format datetime
export const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A'
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
}

// Format time only
export const formatTime = (dateStr) => {
  if (!dateStr) return 'N/A'
  return new Date(dateStr).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
}

// Calculate flight/bus duration
export const getDuration = (departure, arrival) => {
  if (!departure || !arrival) return 'N/A'
  const diff = new Date(arrival) - new Date(departure)
  const h = Math.floor(diff / 3600000)
  const m = Math.floor((diff % 3600000) / 60000)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

// Get travel type icon
export const getTravelIcon = (type) => {
  switch (type) {
    case 'flight':  return '✈️'
    case 'bus':     return '🚌'
    case 'package': return '🏖️'
    default:        return '🌍'
  }
}

// Get class badge color
export const getClassBadge = (cls) => {
  const map = {
    economy: 'badge-blue',
    business: 'badge-violet',
    first: 'badge-gold',
    sleeper: 'badge-green',
    ac: 'badge-blue',
    'non-ac': 'badge-gray',
  }
  return map[cls] || 'badge-gray'
}

// Get status badge class
export const getStatusClass = (status) => {
  const map = {
    pending: 'status-pending',
    confirmed: 'status-confirmed',
    cancelled: 'status-cancelled',
    completed: 'status-completed',
  }
  return `badge ${map[status] || 'badge-gray'}`
}

// Render star rating
export const renderStars = (rating) => {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0))
}

// Truncate text
export const truncate = (str, n = 60) =>
  str && str.length > n ? str.substring(0, n) + '…' : str

// Get error message from axios error
export const getErrorMsg = (err) =>
  err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.'

// Generate initials from name
export const getInitials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
