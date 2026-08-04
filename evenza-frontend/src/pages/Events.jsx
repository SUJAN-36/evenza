import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { eventsAPI, savedAPI } from "../services/api";
import "../styles/events.css";
import PageTransition from "../components/PageTransition";
import { motion } from "framer-motion";
import {
  fadeUp,
  fade,
  staggerContainer,
  cardVariant,
  fadeOnly,
  slideUp,
  popIn,
} from "../animations/animations";
import { pressAnimation } from "../animations/animations";

const categories = [
  { id: "all",     label: "✦ All Events" },
  { id: "popular", label: "🔥 Popular" },
  { id: "sports",  label: "⚽ Sports" },
  { id: "concert", label: "🎵 Concert" },
  { id: "online",  label: "💻 Online" },
  { id: "others",  label: "🎭 Others" },
];

function EventCard({ event, savedIds, onToggleSave }) {
  const navigate = useNavigate();
  const isSaved = savedIds.includes(event.id);

  return (

    <motion.div
      className="event-card"
      variants={cardVariant}
      whileTap={{ scale: 0.98 }}
      onClick={() => navigate(`/events/${event.id}`)}
      style={{ cursor: "pointer" }}
      >
      <div className="event-card-img"
        style={event.image_url ? { backgroundImage: `url(${event.image_url})`, backgroundSize: "cover", backgroundPosition: "center" } : {}}>
        {!event.image_url && <div className="event-card-img-placeholder">🎟️</div>}
        <div className="event-card-img-overlay" />
        <div className="event-card-category">{event.category}</div>
        {/* Heart button */}
        <button
          className={`event-save-btn ${isSaved ? "saved" : ""}`}
          onClick={(e) => { e.stopPropagation(); onToggleSave(event.id, isSaved); }}
          title={isSaved ? "Unsave" : "Save event"}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"}>
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
              stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
      <div className="event-card-body">
        <h3 className="event-card-title">{event.title}</h3>
        <div className="event-card-meta">
          <span className="meta-item">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/>
              <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="1.5"/>
              <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="1.5"/>
              <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            {event.date}
          </span>
          <span className="meta-item">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            {event.location}
          </span>
        </div>
        <div className="event-card-footer">
          <span className="event-price">
            {event.price === 0 ? <span className="price-free">Free</span> : <>₹{Number(event.price).toLocaleString()}</>}
          </span>
          <button className="book-btn" onClick={(e) => { e.stopPropagation(); navigate(`/events/${event.id}`); }}>
            Book Now
          </button>
        </div>
      </div>
    </motion.div>

  );
}

function Events() {
  const [events, setEvents] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEvents = async (cat, q) => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (cat !== "all" && cat !== "popular") params.category = cat;
      if (q) params.search = q;
      const data = await eventsAPI.getAll(params);
      setEvents(data.events);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(activeCategory, search);
    // Load saved IDs
    savedAPI.getIds().then((data) => setSavedIds(data.ids)).catch(() => {});
  }, [activeCategory]);

  useEffect(() => {
    const timer = setTimeout(() => fetchEvents(activeCategory, search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleToggleSave = async (eventId, isSaved) => {
    try {
      if (isSaved) {
        await savedAPI.unsave(eventId);
        setSavedIds((prev) => prev.filter((id) => id !== eventId));
      } else {
        await savedAPI.save(eventId);
        setSavedIds((prev) => [...prev, eventId]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="events-page">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="grid-overlay" />

      <div className="events-container">
        <motion.div
          className="events-header"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div
            className="badge"
            variants={fadeOnly}
          >✦ Explore Events</motion.div>
          <motion.h1
            className="events-title"
            variants={fadeUp}
            >Find Your Next <span className="gradient-text">Experience</span>
          </motion.h1>

          <motion.div className="search-wrapper" variants={slideUp} > 
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
               <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="1.5"/> 
            </svg> 
                <input type="text" className="search-input" 
                       placeholder="Search events or locations..." 
                       value={search} onChange={(e) => setSearch(e.target.value)} /> 
          </motion.div> 
                
        </motion.div>

        <motion.div
          className="category-tabs"
          variants={popIn}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.15 }}
        >
          {categories.map((cat) => (
            <button key={cat.id} className={`category-tab ${activeCategory === cat.id ? "active" : ""}`}
              onClick={() => setActiveCategory(cat.id)}>
              {cat.label}
            </button>
          ))}
        </motion.div>

        {loading ? (
          <div className="events-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton-img" />
                <div className="skeleton-body">
                  <div className="skeleton-line long" />
                  <div className="skeleton-line short" />
                  <div className="skeleton-line short" />
                  <div className="skeleton-footer">
                    <div className="skeleton-price" />
                    <div className="skeleton-btn" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="events-error"><span>⚠️</span><p>{error}</p></div>
        ) : (
          <>
            <motion.p
              className="results-count"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.2 }}
            >{events.length} event{events.length !== 1 ? "s" : ""} found
            </motion.p>

            {events.length > 0 ? (
              <motion.div
                className="events-grid"
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                >
                {events.map((event) => (
                  <EventCard key={event.id} event={event} savedIds={savedIds} onToggleSave={handleToggleSave} />
                ))}
              </motion.div>
            ) : (
              <div className="no-results">
                <span className="no-results-icon">🔍</span>
                <p>No events found. Try a different category or search.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Events;
