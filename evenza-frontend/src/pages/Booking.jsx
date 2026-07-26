import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { eventsAPI, bookingsAPI } from "../services/api";
import "../styles/booking.css";
import PageTransition from "../components/PageTransition";

const generateSeats = (rows, cols, bookedCount) => {
  const rowLabels = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".slice(0, rows).split("");

  const allSeatIds = [];
  rowLabels.forEach((row) => {
    for (let i = 1; i <= cols; i++) allSeatIds.push(`${row}${i}`);
  });

  // Randomly pick booked seats
  const shuffled = [...allSeatIds].sort(() => Math.random() - 0.5);
  const bookedSeats = new Set(shuffled.slice(0, bookedCount));

  return rowLabels.map((row) => ({
    row,
    seats: Array.from({ length: cols }, (_, i) => ({
      id: `${row}${i + 1}`,
      booked: bookedSeats.has(`${row}${i + 1}`),
    })),
  }));
};

const STEPS = ["Seats & Tickets", "Payment", "Confirmation"];

function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [cardData, setCardData] = useState({ number: "", expiry: "", cvv: "", name: "" });
  const [upiId, setUpiId] = useState("");
  const [bank, setBank] = useState("");
  const [booking, setBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const [seats, setSeats] = useState([]);

  useEffect(() => {
    if (event) {
      const totalCells = (event.seat_rows || 8) * (event.seat_cols || 10);
      const booked = totalCells - (event.available_seats || totalCells);
      setSeats(generateSeats(
        event.seat_rows || 8,
        event.seat_cols || 10,
        booked
      )); 
       }
  }, [event]);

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
    <div className="booking-page">
      <div className="not-found"><div className="loading-spinner" /><p>Loading...</p></div>
    </div>
  );

  if (error || !event) return (
    <div className="booking-page">
      <div className="not-found">
        <span>😕</span><p>{error || "Event not found."}</p>
        <button onClick={() => navigate("/events")} className="back-btn">Back to Events</button>
      </div>
    </div>
  );

  const ticketCount = event.has_seats ? (selectedSeats.length || 1) : quantity;
  const total = event.price * ticketCount;

  const canProceedStep1 = event.has_seats ? selectedSeats.length > 0 : quantity > 0;
  const canProceedStep2 = paymentMethod !== "" && (
    paymentMethod === "cash" ||
    (paymentMethod === "upi" && upiId.trim() !== "") ||
    (paymentMethod === "netbanking" && bank !== "") ||
    (paymentMethod === "card" && cardData.number && cardData.expiry && cardData.cvv && cardData.name)
  );

  const toggleSeat = (seatId) => {
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  };

  const handleConfirm = async () => {
  setSubmitting(true);
  setError("");
  try {
    const data = await bookingsAPI.create({
      event_id: event.id,
      seats: selectedSeats.join(","),
      quantity,
      payment_method: paymentMethod,
    });
    setBooking(data.booking);
    setSubmitting(false);

    // Skip processing for cash
    if (paymentMethod === "cash") {
      setStep(3);
      return;
    }

    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setStep(3);
    }, 3000);
  } catch (err) {
    setError(err.message);
    setSubmitting(false);
  }
};

  return (
    <PageTransition>
    <div className="booking-page">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="grid-overlay" />

      <div className="booking-container">
        {step < 3 && !processing && (
          <button className="back-btn" onClick={() => step === 1 ? navigate(`/events/${id}`) : setStep(step - 1)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M5 12l7 7M5 12l7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {step === 1 ? "Back to Event" : "Back"}
          </button>
        )}

        {step < 3 && !processing && (
          <div className="step-indicator">
            {STEPS.map((label, i) => (
              <div key={i} className="step-item">
                <div className={`step-circle ${step === i + 1 ? "active" : step > i + 1 ? "done" : ""}`}>
                  {step > i + 1 ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : i + 1}
                </div>
                <span className={`step-label ${step === i + 1 ? "active" : ""}`}>{label}</span>
                {i < STEPS.length - 1 && <div className={`step-line ${step > i + 1 ? "done" : ""}`} />}
              </div>
            ))}
          </div>
        )}

        <div className="booking-layout">

          {/* Step 1 */}
          {step === 1 && (
            <div className="booking-main">
              <div className="booking-card">
                <h2 className="booking-card-title">{event.has_seats ? "Select Your Seats" : "Select Tickets"}</h2>
                {event.has_seats ? (
                  <>
                    <div className="stage-label">
                      <div className="stage-bar" /><span>STAGE</span><div className="stage-bar" />
                    </div>
                    <div className="seat-grid">
                      {seats.map(({ row, seats: rowSeats }) => (
                        <div key={row} className="seat-row">
                          <span className="row-label">{row}</span>
                          <div className="seat-row-seats">
                            {rowSeats.map((seat) => (
                              <button key={seat.id} disabled={seat.booked}
                                onClick={() => toggleSeat(seat.id)}
                                className={`seat ${seat.booked ? "booked" : selectedSeats.includes(seat.id) ? "selected" : "available"}`}
                                title={seat.id} />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="seat-legend">
                      <div className="legend-item"><div className="legend-box available" />Available</div>
                      <div className="legend-item"><div className="legend-box selected" />Selected</div>
                      <div className="legend-item"><div className="legend-box booked" />Booked</div>
                    </div>
                    {selectedSeats.length > 0 && (
                      <p className="selected-seats-info">Selected: <span>{selectedSeats.join(", ")}</span></p>
                    )}
                  </>
                ) : (
                  <div className="quantity-selector">
                    <p className="quantity-label">Number of Tickets</p>
                    <div className="quantity-controls">
                      <button className="qty-btn" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
                      <span className="qty-value">{quantity}</span>
                      <button className="qty-btn" onClick={() => setQuantity(Math.min(10, quantity + 1))}>+</button>
                    </div>
                    <p className="quantity-note">Max 10 tickets per booking</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div className="booking-main">
              <div className="booking-card">
                <h2 className="booking-card-title">Payment Method</h2>
                {error && <div style={{ color: "#f87171", fontSize: "0.85rem", padding: "10px 14px", background: "rgba(239,68,68,0.08)", borderRadius: "8px", border: "1px solid rgba(239,68,68,0.2)" }}>{error}</div>}
                <div className="payment-methods">
                  {[
                    { id: "card", label: "Credit / Debit Card", icon: "💳" },
                    { id: "upi", label: "UPI", icon: "📱" },
                    { id: "netbanking", label: "Net Banking", icon: "🏦" },
                    { id: "cash", label: "Cash on Arrival", icon: "💵" },
                  ].map((method) => (
                    <button key={method.id} className={`payment-method-btn ${paymentMethod === method.id ? "active" : ""}`}
                      onClick={() => setPaymentMethod(method.id)}>
                      <span className="pm-icon">{method.icon}</span>
                      <span>{method.label}</span>
                      <div className="pm-radio">{paymentMethod === method.id && <div className="pm-radio-dot" />}</div>
                    </button>
                  ))}
                </div>

                {paymentMethod === "card" && (
                  <div className="payment-fields">
                    <div className="pfield-group">
                      <label className="pfield-label">Cardholder Name</label>
                      <input className="pfield-input" placeholder="John Doe" value={cardData.name} onChange={(e) => setCardData({ ...cardData, name: e.target.value })} />
                    </div>
                    <div className="pfield-group">
                      <label className="pfield-label">Card Number</label>
                      <input className="pfield-input" placeholder="1234 5678 9012 3456" maxLength={19}
                        value={cardData.number}
                        onChange={(e) => { const val = e.target.value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim(); setCardData({ ...cardData, number: val }); }} />
                    </div>
                    <div className="pfield-row">
                      <div className="pfield-group">
                        <label className="pfield-label">Expiry</label>
                        <input className="pfield-input" placeholder="MM/YY" maxLength={5}
                          value={cardData.expiry}
                          onChange={(e) => { let val = e.target.value.replace(/\D/g, ""); if (val.length >= 3) val = val.slice(0, 2) + "/" + val.slice(2); setCardData({ ...cardData, expiry: val }); }} />
                      </div>
                      <div className="pfield-group">
                        <label className="pfield-label">CVV</label>
                        <input className="pfield-input" placeholder="•••" maxLength={3} type="password"
                          value={cardData.cvv} onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, "") })} />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === "upi" && (
                  <div className="payment-fields">
                    <div className="pfield-group">
                      <label className="pfield-label">UPI ID</label>
                      <input className="pfield-input" placeholder="yourname@upi" value={upiId} onChange={(e) => setUpiId(e.target.value)} />
                    </div>
                  </div>
                )}

                {paymentMethod === "netbanking" && (
                  <div className="payment-fields">
                    <div className="pfield-group">
                      <label className="pfield-label">Select Bank</label>
                      <select className="pfield-input pfield-select" value={bank} onChange={(e) => setBank(e.target.value)}>
                        <option value="">-- Choose your bank --</option>
                        <option value="sbi">State Bank of India</option>
                        <option value="hdfc">HDFC Bank</option>
                        <option value="icici">ICICI Bank</option>
                        <option value="axis">Axis Bank</option>
                        <option value="kotak">Kotak Mahindra Bank</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                )}

                {paymentMethod === "cash" && (
                  <div className="cash-note">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
                      <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="1.5"/>
                      <line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="1.5"/>
                    </svg>
                    Please arrive 30 minutes early and pay at the venue counter. Carry a valid ID.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Processing Screen */}
          {processing && (
            <div className="processing-overlay">
              <div className="processing-wrapper">
                <div className="processing-ring">
                  <div className="processing-spinner" />
                  <div className="processing-icon">
                    {{ card: "💳", upi: "📱", netbanking: "🏦" }[paymentMethod]}
                  </div>
                </div>
                <h2 className="processing-title">Processing Payment</h2>
                <p className="processing-subtitle">Please wait while we confirm your booking...</p>
                <div className="processing-steps">
                  <div className="proc-step proc-step-1">
                    <div className="proc-dot" />
                    <span>Verifying payment details</span>
                  </div>
                  <div className="proc-step proc-step-2">
                    <div className="proc-dot" />
                    <span>Securing your seats</span>
                  </div>
                  <div className="proc-step proc-step-3">
                    <div className="proc-dot" />
                    <span>Generating ticket</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3 - Confirmation */}
          {step === 3 && booking && (
            <div className="confirmation-wrapper" style={{ width: "100%" }}>
              <div className="confirmation-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                  <path d="M20 6L9 17l-5-5" stroke="#00e5ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2 className="confirmation-title">Booking Confirmed!</h2>
              <p className="confirmation-subtitle">Your tickets have been booked successfully.</p>

              <div className="confirmation-card">
                <div className="conf-row"><span className="conf-label">Booking ID</span><span className="conf-value conf-id">{booking.booking_ref}</span></div>
                <div className="conf-divider" />
                <div className="conf-row"><span className="conf-label">Event</span><span className="conf-value">{booking.event_title}</span></div>
                <div className="conf-row"><span className="conf-label">Date & Time</span><span className="conf-value">{booking.date} · {booking.time}</span></div>
                <div className="conf-row"><span className="conf-label">Venue</span><span className="conf-value">{booking.venue}</span></div>
                {booking.seats && <div className="conf-row"><span className="conf-label">Seats</span><span className="conf-value">{booking.seats}</span></div>}
                <div className="conf-row"><span className="conf-label">Tickets</span><span className="conf-value">{ticketCount}</span></div>
                <div className="conf-row"><span className="conf-label">Payment</span><span className="conf-value">{{ card: "Card", upi: "UPI", netbanking: "Net Banking", cash: "Cash on Arrival" }[paymentMethod]}</span></div>
                <div className="conf-divider" />
                <div className="conf-row"><span className="conf-label">Total Paid</span><span className="conf-value conf-total">{total === 0 ? "Free" : `₹${total.toLocaleString()}`}</span></div>
              </div>

              <div className="confirmation-actions">
                <button className="conf-btn-outline" onClick={() => navigate("/events")}>Browse More Events</button>
                <button className="conf-btn-primary" onClick={() => navigate("/my-bookings")}>My Bookings</button>
              </div>
            </div>
          )}

          {/* Order Summary */}
          {step < 3 && !processing && (
            <div className="order-summary">
              <div className="summary-card">
                <h3 className="summary-title">Order Summary</h3>
                <div className="summary-event">
                  <p className="summary-event-name">{event.title}</p>
                  <p className="summary-event-meta">{event.date} · {event.time}</p>
                  <p className="summary-event-meta">{event.venue}</p>
                </div>
                <div className="summary-divider" />
                <div className="summary-row"><span>Tickets</span><span>{ticketCount}x</span></div>
                <div className="summary-row"><span>Price per ticket</span><span>{event.price === 0 ? "Free" : `₹${Number(event.price).toLocaleString()}`}</span></div>
                {event.has_seats && selectedSeats.length > 0 && (
                  <div className="summary-row"><span>Seats</span><span className="summary-seats">{selectedSeats.join(", ")}</span></div>
                )}
                <div className="summary-divider" />
                <div className="summary-row summary-total">
                  <span>Total</span>
                  <span>{total === 0 ? "Free" : `₹${total.toLocaleString()}`}</span>
                </div>
                <button
                  className={`summary-proceed-btn ${(step === 1 && !canProceedStep1) || (step === 2 && !canProceedStep2) || submitting ? "disabled" : ""}`}
                  disabled={(step === 1 && !canProceedStep1) || (step === 2 && !canProceedStep2) || submitting}
                  onClick={() => step === 1 ? setStep(2) : handleConfirm()}
                >
                  {submitting ? <span className="btn-spinner" style={{ borderColor: "rgba(6,13,26,0.3)", borderTopColor: "#060d1a" }} /> : (
                    <>
                      <span>{step === 1 ? "Proceed to Payment" : "Confirm Booking"} </span>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
    </PageTransition>
  );
}

export default Booking;
