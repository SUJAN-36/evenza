import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { bookingsAPI } from "../services/api";
import Ticket from "../components/Ticket";
import "../styles/mybookings.css";
import PageTransition from "../components/PageTransition";

function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const data = await bookingsAPI.myBookings();
      setBookings(data.bookings);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel booking for "${booking.event_title}"?`)) return;
    setCancelling(booking.id);
    try {
      await bookingsAPI.cancel(booking.id);
      setBookings((prev) =>
        prev.map((b) => b.id === booking.id ? { ...b, status: "cancelled" } : b)
      );
    } catch (err) {
      alert("Cancel failed: " + err.message);
    } finally {
      setCancelling(null);
    }
  };

  const active    = bookings.filter((b) => b.status === "confirmed");
  const cancelled = bookings.filter((b) => b.status === "cancelled");

  const statusColor = { confirmed: "#22c55e", cancelled: "#ef4444", pending: "#eab308" };

  const BookingCard = ({ booking }) => (
    <div className={`mybooking-card ${booking.status}`}>
      <div className="mybooking-card-left">
        <div className="booking-event-icon">🎟️</div>
        <div className="booking-info">
          <h3 className="booking-event-title">{booking.event_title}</h3>
          <div className="booking-meta">
            <span className="booking-meta-item">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="1.5"/>
                <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="1.5"/>
                <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              {booking.date} · {booking.time}
            </span>
            <span className="booking-meta-item">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="1.5"/>
                <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              {booking.venue}, {booking.location}
            </span>
            {booking.seats && (
              <span className="booking-meta-item">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <path d="M20 12V22H4V12" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M22 7H2v5h20V7z" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
                Seats: {booking.seats}
              </span>
            )}
          </div>
          <div className="booking-tags">
            <span className="booking-ref">#{booking.booking_ref}</span>
            <span className="booking-payment">
              {{ card: "💳 Card", upi: "📱 UPI", netbanking: "🏦 Net Banking", cash: "💵 Cash" }[booking.payment_method] || booking.payment_method}
            </span>
          </div>
        </div>
      </div>

      <div className="mybooking-card-right">
        <div className="booking-amount">
          {booking.total_amount === 0 ? (
            <span className="amount-free">Free</span>
          ) : (
            <span className="amount">₹{booking.total_amount.toLocaleString()}</span>
          )}
        </div>
        <span className="booking-status" style={{ color: statusColor[booking.status] }}>
          <span className="status-dot" style={{ background: statusColor[booking.status] }} />
          {booking.status}
        </span>
        {booking.status === "confirmed" && (
          <>
            <button className="view-ticket-btn" onClick={() => setSelectedTicket(booking)}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M20 12V22H4V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M22 7H2v5h20V7z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              Ticket
            </button>
            <button
              className="cancel-btn"
              onClick={() => handleCancel(booking)}
              disabled={cancelling === booking.id}
            >
              {cancelling === booking.id ? (
                <span className="btn-spinner-sm" />
              ) : (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
                    <line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" strokeWidth="1.5"/>
                    <line x1="9" y1="9" x2="15" y2="15" stroke="currentColor" strokeWidth="1.5"/>
                  </svg>
                  Cancel
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <PageTransition>
    <div className="mybookings-page">
      {selectedTicket && (
        <Ticket booking={selectedTicket} onClose={() => setSelectedTicket(null)} />
      )}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="grid-overlay" />

      <div className="mybookings-container">
        <button className="back-btn" onClick={() => navigate("/events")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M5 12l7 7M5 12l7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back to Events
        </button>

        <div className="mybookings-header">
          <h1 className="mybookings-title">My Bookings</h1>
          <p className="mybookings-subtitle">All your event tickets in one place</p>
          {!loading && (
            <div className="bookings-summary">
              <div className="summary-chip confirmed">{active.length} Active</div>
              <div className="summary-chip cancelled">{cancelled.length} Cancelled</div>
              <div className="summary-chip total">{bookings.length} Total</div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="bookings-loading">
            <div className="loading-spinner" />
            <p>Loading your bookings...</p>
          </div>
        ) : error ? (
          <div className="bookings-error">
            <span>⚠️</span>
            <p>{error}</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bookings-empty">
            <span className="empty-icon">🎟️</span>
            <h3>No bookings yet</h3>
            <p>You haven't booked any events. Start exploring!</p>
            <button className="browse-btn" onClick={() => navigate("/events")}>Browse Events</button>
          </div>
        ) : (
          <div className="bookings-sections">
            {active.length > 0 && (
              <div className="bookings-section">
                <h2 className="section-label">Active Bookings</h2>
                <div className="bookings-list">
                  {active.map((b) => <BookingCard key={b.id} booking={b} />)}
                </div>
              </div>
            )}
            {cancelled.length > 0 && (
              <div className="bookings-section">
                <h2 className="section-label muted">Cancelled</h2>
                <div className="bookings-list">
                  {cancelled.map((b) => <BookingCard key={b.id} booking={b} />)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
    </PageTransition>
  );
}

export default MyBookings;
