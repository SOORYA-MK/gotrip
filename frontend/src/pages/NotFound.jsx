import { useNavigate } from 'react-router-dom'
import './NotFound.css'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="notfound-page">
      <div className="notfound-content">
        <div className="notfound-code">404</div>
        <h1>Lost in Transit</h1>
        <p>Looks like this destination doesn't exist on our map.<br />Let's get you back on track.</p>
        <div className="notfound-actions">
          <button className="btn-home" onClick={() => navigate('/')}>🏠 Go Home</button>
          <button className="btn-search" onClick={() => navigate('/search')}>🔍 Search Trips</button>
        </div>
      </div>
    </div>
  )
}
