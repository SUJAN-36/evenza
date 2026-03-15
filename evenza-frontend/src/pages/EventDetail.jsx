import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { eventsAPI } from "../services/api";
import "../styles/eventdetail.css";
import PageTransition from "../components/PageTransition";

function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const data = await eventsAPI.getOne(id);
        setEvent(data.event);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  if (loading) return (
    <div className="eventdetail-page">
      <div className="detail-loading">
        <div className="loading-spinner" />
        <p>Loading event...</p>
      </div>
    </div>
  );

  if (error || !event) return (
    <div className="eventdetail-page">
      <div className="not-found">
        <span>😕</span>
        <p>{error || "Event not found."}</p>
        <button onClick={() => navigate("/events")} className="back-btn">Back to Events</button>
      </div>
    </div>
  );

  const categoryEmojis = { concert: "🎵", sports: "⚽", online: "💻", others: "🎭" };

  return (
    <PageTransition>
    <div className="eventdetail-page">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="grid-overlay" />

      <div className="eventdetail-container">
        <button className="back-btn" onClick={() => navigate("/events")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M5 12l7 7M5 12l7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back to Events
        </button>

        <div className="eventdetail-card">
          <div className="eventdetail-banner" style={event.image_url ? { backgroundImage: `url(${event.image_url})`, backgroundSize: "cover", backgroundPosition: "center" } : {}}>
            <div className="banner-category">
              {categoryEmojis[event.category]} {event.category}
            </div>
            <div className="banner-overlay" />
          </div>

          <div className="eventdetail-content">
            <div className="detail-title-row">
              <h1 className="detail-title">{event.title}</h1>
              <div className="detail-price">
                {event.price === 0 ? (
                  <span className="price-free">Free</span>
                ) : (
                  <span>₹{Number(event.price).toLocaleString()}</span>
                )}
                {event.price > 0 && <span className="price-label">per ticket</span>}
              </div>
            </div>

            <div className="detail-meta">
              <div className="detail-meta-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                  <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="1.5"/>
                  <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="1.5"/>
                  <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
                <div>
                  <p className="meta-label">Date & Time</p>
                  <p className="meta-value">{event.date} · {event.time}</p>
                </div>
              </div>

              <div className="detail-meta-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
                <div>
                  <p className="meta-label">Location</p>
                  <p className="meta-value">{event.venue}, {event.location}</p>
                </div>
              </div>

              <div className="detail-meta-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
                <div>
                  <p className="meta-label">Seats Available</p>
                  <p className="meta-value">{Number(event.available_seats).toLocaleString()} seats left</p>
                </div>
              </div>
            </div>

            <div className="detail-divider" />

            <div className="detail-description">
              <h3 className="section-label">About this Event</h3>
              <p>{event.description}</p>
            </div>

            <div className="detail-divider" />

            <div className="detail-footer">
              <div className="seats-indicator">
                <div className={`seats-dot ${event.available_seats < 100 ? "low" : "good"}`} />
                <span>{event.available_seats < 20 ? "Filling fast!" : "Good availability"}</span>
              </div>
              <button className="book-now-btn" onClick={() => navigate(`/booking/${event.id}`)}>
                {event.price === 0 ? "Register Now" : "Book Now"}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    </PageTransition>
  );
}

export default EventDetail;
