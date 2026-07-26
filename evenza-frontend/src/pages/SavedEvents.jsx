import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { savedAPI } from "../services/api";
import "../styles/savedevents.css";
import PageTransition from "../components/PageTransition";

function SavedEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);

  useEffect(() => {
    savedAPI.getAll()
      .then((data) => setEvents(data.events))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleUnsave = async (e, eventId) => {
    e.stopPropagation();
    setRemoving(eventId);
    try {
      await savedAPI.unsave(eventId);
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
    } catch (err) {
      console.error(err);
    } finally {
      setRemoving(null);
    }
  };

  return (
    <PageTransition>
    <div className="saved-page">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="grid-overlay" />

      <div className="saved-container">
        <button className="back-btn" onClick={() => navigate("/events")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M5 12l7 7M5 12l7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back to Events
        </button>

        <div className="saved-header">
          <h1 className="saved-title">Saved Events</h1>
          <p className="saved-subtitle">Events you've bookmarked for later</p>
          {!loading && (
            <div className="saved-count-chip">{events.length} saved</div>
          )}
        </div>

        {loading ? (
          <div className="saved-loading">
            <div className="loading-spinner" />
            <p>Loading saved events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="saved-empty">
            <span className="empty-icon">🤍</span>
            <h3>Nothing saved yet</h3>
            <p>Tap the heart on any event to save it here.</p>
            <button className="browse-btn" onClick={() => navigate("/events")}><span>Browse Events</span></button>
          </div>
        ) : (
          <div className="saved-grid">
            {events.map((event) => (
              <div
                key={event.id}
                className="saved-card"
                onClick={() => navigate(`/events/${event.id}`)}
              >
                {/* Image */}
                <div className="saved-card-img"
                  style={event.image_url ? {
                    backgroundImage: `url(${event.image_url})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center"
                  } : {}}>
                  {!event.image_url && <div className="saved-img-placeholder">🎟️</div>}
                  <div className="saved-card-img-overlay" />
                  <span className="saved-card-category">{event.category}</span>
                  {/* Unsave button */}
                  <button
                    className={`unsave-btn ${removing === event.id ? "removing" : ""}`}
                    onClick={(e) => handleUnsave(e, event.id)}
                    title="Remove from saved"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>

                {/* Body */}
                <div className="saved-card-body">
                  <h3 className="saved-card-title">{event.title}</h3>
                  <div className="saved-card-meta">
                    <span className="saved-meta-item">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                        <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                        <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="1.5"/>
                        <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="1.5"/>
                        <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="1.5"/>
                      </svg>
                      {event.date} · {event.time}
                    </span>
                    <span className="saved-meta-item">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="1.5"/>
                        <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="1.5"/>
                      </svg>
                      {event.venue}, {event.location}
                    </span>
                  </div>
                  <div className="saved-card-footer">
                    <span className="saved-price">
                      {event.price === 0 ? <span className="price-free">Free</span> : <>₹{Number(event.price).toLocaleString()}</>}
                    </span>
                    <button className="book-now-btn"
                      onClick={(e) => { e.stopPropagation(); navigate(`/booking/${event.id}`); }}>
                      Book Now →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </PageTransition>
  );
}

export default SavedEvents;
