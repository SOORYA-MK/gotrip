import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// Pages
import HomePage       from './pages/HomePage'
import LoginPage      from './pages/LoginPage'
import RegisterPage   from './pages/RegisterPage'
import SearchPage     from './pages/SearchPage'
import ListingDetail  from './pages/ListingDetail'
import BookingPage    from './pages/BookingPage'
import PaymentPage    from './pages/PaymentPage'
import PaymentSuccess from './pages/PaymentSuccess'
import MyBookings     from './pages/MyBookings'
import BookingDetail  from './pages/BookingDetail'
import Dashboard      from './pages/Dashboard'
import ProfilePage    from './pages/ProfilePage'
import AdminPage      from './pages/AdminPage'
import NotFound       from './pages/NotFound'

// Protected route wrapper
const Protected = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return <div className="page-loader"><div className="spinner" /></div>
  return user ? children : <Navigate to="/login" replace />
}

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return <div className="page-loader"><div className="spinner" /></div>
  return user?.role === 'admin' ? children : <Navigate to="/dashboard" replace />
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Public */}
          <Route path="/"         element={<HomePage />} />
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/search"   element={<SearchPage />} />
          <Route path="/listing/:id" element={<ListingDetail />} />

          {/* Protected */}
          <Route path="/booking/:id"   element={<Protected><BookingPage /></Protected>} />
          <Route path="/payment/:id"   element={<Protected><PaymentPage /></Protected>} />
          <Route path="/payment/success/:id" element={<Protected><PaymentSuccess /></Protected>} />
          <Route path="/my-bookings"   element={<Protected><MyBookings /></Protected>} />
          <Route path="/booking/detail/:id" element={<Protected><BookingDetail /></Protected>} />
          <Route path="/dashboard"     element={<Protected><Dashboard /></Protected>} />
          <Route path="/profile"       element={<Protected><ProfilePage /></Protected>} />

          {/* Admin */}
          <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
