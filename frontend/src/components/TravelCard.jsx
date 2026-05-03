import { Link } from 'react-router-dom'
import { formatCurrency, formatTime, getDuration, getTravelIcon, getClassBadge, renderStars } from '../utils/helpers'
import './TravelCard.css'

export default function TravelCard({ listing }) {
  const {
    id, type, title, source, destination,
    departure_time, arrival_time, price,
    airline_bus, available_seats, class_type,
    rating, amenities = [], image_url,
  } = listing

  const icon = getTravelIcon(type)
  const duration = getDuration(departure_time, arrival_time)

  return (
    <div className="travel-card card">
      {/* Image */}
      <div className="tc-image">
        {image_url ? (
          <img src={image_url} alt={title} loading="lazy" />
        ) : (
          <div className="tc-image-placeholder">{icon}</div>
        )}
        <div className="tc-type-badge">
          <span>{icon}</span>
          <span>{type}</span>
        </div>
        {available_seats < 10 && (
          <div className="tc-urgency">Only {available_seats} left!</div>
        )}
      </div>

      {/* Body */}
      <div className="tc-body">
        {/* Route */}
        <div className="tc-route">
          <div className="tc-city">
            <span className="tc-city-code">{source.substring(0, 3).toUpperCase()}</span>
            <span className="tc-city-name">{source}</span>
            {departure_time && <span className="tc-time">{formatTime(departure_time)}</span>}
          </div>

          <div className="tc-arrow">
            <div className="tc-line" />
            <span className="tc-duration">{duration}</span>
            <div className="tc-line" />
            <span className="tc-arrow-icon">→</span>
          </div>

          <div className="tc-city tc-city-right">
            <span className="tc-city-code">{destination.substring(0, 3).toUpperCase()}</span>
            <span className="tc-city-name">{destination}</span>
            {arrival_time && <span className="tc-time">{formatTime(arrival_time)}</span>}
          </div>
        </div>

        {/* Meta */}
        <div className="tc-meta">
          <span className="tc-carrier">{airline_bus}</span>
          <span className={`badge ${getClassBadge(class_type)}`}>{class_type}</span>
        </div>

        {/* Amenities */}
        {amenities.length > 0 && (
          <div className="tc-amenities">
            {amenities.slice(0, 3).map((a, i) => (
              <span key={i} className="tc-amenity">✓ {a}</span>
            ))}
            {amenities.length > 3 && <span className="tc-amenity tc-more">+{amenities.length - 3}</span>}
          </div>
        )}

        {/* Footer */}
        <div className="tc-footer">
          <div className="tc-price-block">
            <span className="tc-price">{formatCurrency(price)}</span>
            <span className="tc-per">/ person</span>
          </div>
          <div className="tc-right">
            <div className="tc-rating">
              <span className="star">★</span>
              <span>{rating?.toFixed(1)}</span>
            </div>
            <Link to={`/listing/${id}`} className="btn btn-primary btn-sm">Book Now</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
