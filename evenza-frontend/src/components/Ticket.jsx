import { useRef } from "react";
import { QRCodeSVG as QRCode } from "qrcode.react";
import "../styles/ticket.css";

function Ticket({ booking, onClose }) {
  const ticketRef = useRef(null);

  const handleDownload = async () => {
    const { default: html2canvas } = await import("html2canvas");
    const canvas = await html2canvas(ticketRef.current, {
      backgroundColor: "#060d1a",
      scale: 2,
      useCORS: true,
    });
    const link = document.createElement("a");
    link.download = `evenza-ticket-${booking.booking_ref}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const categoryEmojis = { concert: "🎵", sports: "⚽", online: "💻", others: "🎭" };

  return (
    <div className="ticket-overlay" onClick={onClose}>
      <div className="ticket-modal" onClick={(e) => e.stopPropagation()}>

        {/* Close */}
        <button className="ticket-close" onClick={onClose}>✕</button>

        {/* Actual ticket (what gets downloaded) */}
        <div className="ticket-wrapper" ref={ticketRef}>

          {/* Header strip */}
          <div className="ticket-header">
            <div className="ticket-brand">
              <span className="ticket-brand-icon">✦</span>
              <span className="ticket-brand-name">Evenza</span>
            </div>
            <span className="ticket-category">
              {categoryEmojis[booking.category] || "🎟️"} {booking.category}
            </span>
          </div>

          {/* Event name */}
          <div className="ticket-body">
            <h2 className="ticket-event-name">{booking.event_title}</h2>

            <div className="ticket-info-grid">
              <div className="ticket-info-item">
                <span className="ticket-info-label">Date</span>
                <span className="ticket-info-value">{booking.date}</span>
              </div>
              <div className="ticket-info-item">
                <span className="ticket-info-label">Time</span>
                <span className="ticket-info-value">{booking.time}</span>
              </div>
              <div className="ticket-info-item">
                <span className="ticket-info-label">Venue</span>
                <span className="ticket-info-value">{booking.venue}</span>
              </div>
              <div className="ticket-info-item">
                <span className="ticket-info-label">Location</span>
                <span className="ticket-info-value">{booking.location}</span>
              </div>
              {booking.seats && (
                <div className="ticket-info-item">
                  <span className="ticket-info-label">Seats</span>
                  <span className="ticket-info-value ticket-seats">{booking.seats}</span>
                </div>
              )}
              <div className="ticket-info-item">
                <span className="ticket-info-label">Amount</span>
                <span className="ticket-info-value ticket-amount">
                  {booking.total_amount === 0 ? "Free" : `₹${booking.total_amount.toLocaleString()}`}
                </span>
              </div>
            </div>
          </div>

          {/* Tear line */}
          <div className="ticket-tear">
            <div className="tear-circle left" />
            <div className="tear-line" />
            <div className="tear-circle right" />
          </div>

          {/* Footer with QR */}
          <div className="ticket-footer">
            <div className="ticket-footer-left">
              <p className="ticket-ref-label">Booking Reference</p>
              <p className="ticket-ref">{booking.booking_ref}</p>
              <p className="ticket-footer-note">Present this ticket at the venue</p>
            </div>
            <div className="ticket-qr">
              <QRCode
                value={`EVENZA:${booking.booking_ref}:${booking.event_title}`}
                size={90}
                bgColor="transparent"
                fgColor="#00e5ff"
                level="M"
              />
            </div>
          </div>

        </div>

        {/* Download button (outside ticket so it doesn't get captured) */}
        <button className="ticket-download-btn" onClick={handleDownload}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <span>Download Ticket</span>
        </button>

      </div>
    </div>
  );
}

export default Ticket;
