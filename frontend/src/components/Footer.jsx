import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">✈ GoTrip</div>
            <p>Your ultimate travel companion. Book flights, buses, and dream holiday packages with ease.</p>
            <div className="footer-social">
              <a href="#" className="social-link">𝕏</a>
              <a href="#" className="social-link">in</a>
              <a href="#" className="social-link">ig</a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <Link to="/search?type=flight">Flights</Link>
            <Link to="/search?type=bus">Buses</Link>
            <Link to="/search?type=package">Packages</Link>
          </div>

          <div className="footer-col">
            <h4>Account</h4>
            <Link to="/register">Sign Up</Link>
            <Link to="/login">Login</Link>
            <Link to="/my-bookings">My Bookings</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <a href="#">Help Center</a>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Contact Us</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} GoTrip. Built with ❤️ for travelers.</p>
          <p className="footer-note">Powered by Node.js · React · MySQL</p>
        </div>
      </div>
    </footer>
  )
}
