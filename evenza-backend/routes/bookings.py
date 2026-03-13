from flask import Blueprint, request, jsonify, session
from database import get_db
from auth_helpers import login_required, admin_required, get_current_user
import random
import string

bookings_bp = Blueprint("bookings", __name__)

def generate_ref():
    return "EVZ-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=6))

# ── Create booking ──
@bookings_bp.route("/", methods=["POST"])
def create_booking():
    err = login_required()
    if err: return err

    data = request.get_json()
    event_id       = data.get("event_id")
    seats          = data.get("seats", "")
    quantity       = data.get("quantity", 1)
    payment_method = data.get("payment_method")

    if not event_id or not payment_method:
        return jsonify({"error": "event_id and payment_method are required"}), 400

    conn = get_db()
    cursor = conn.cursor()

    # Get event
    cursor.execute("SELECT * FROM events WHERE id = ?", (event_id,))
    event = cursor.fetchone()
    if not event:
        conn.close()
        return jsonify({"error": "Event not found"}), 404

    total = event["price"] * (len(seats.split(",")) if seats else quantity)
    ref   = generate_ref()

    user = get_current_user()
    cursor.execute("""
        INSERT INTO bookings (booking_ref, user_id, event_id, seats, quantity, total_amount, payment_method)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (ref, user["user_id"], event_id, seats, quantity, total, payment_method))
    conn.commit()
    conn.close()

    return jsonify({
        "message": "Booking confirmed",
        "booking": {
            "booking_ref":     ref,
            "event_title":     event["title"],
            "date":            event["date"],
            "time":            event["time"],
            "venue":           event["venue"],
            "seats":           seats,
            "quantity":        quantity,
            "total_amount":    total,
            "payment_method":  payment_method,
            "status":          "confirmed"
        }
    }), 201


# ── Get my bookings ──
@bookings_bp.route("/my", methods=["GET"])
def my_bookings():
    err = login_required()
    if err: return err

    conn = get_db()
    cursor = conn.cursor()
    user = get_current_user()
    cursor.execute("""
        SELECT b.*, e.title as event_title, e.date, e.time, e.venue, e.location
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        WHERE b.user_id = ?
        ORDER BY b.booking_date DESC
    """, (user["user_id"],))
    bookings = [dict(row) for row in cursor.fetchall()]
    conn.close()

    return jsonify({"bookings": bookings}), 200


# ── Get all bookings (admin only) ──
@bookings_bp.route("/", methods=["GET"])
def all_bookings():
    err = admin_required()
    if err: return err

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT b.*, e.title as event_title, u.name as user_name, u.email as user_email
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        JOIN users u ON b.user_id = u.id
        ORDER BY b.booking_date DESC
    """)
    bookings = [dict(row) for row in cursor.fetchall()]
    conn.close()

    return jsonify({"bookings": bookings}), 200


# ── Cancel booking ──
@bookings_bp.route("/<int:booking_id>", methods=["DELETE"])
def cancel_booking(booking_id):
    err = login_required()
    if err: return err

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,))
    booking = cursor.fetchone()

    if not booking:
        conn.close()
        return jsonify({"error": "Booking not found"}), 404

    if booking["user_id"] != get_current_user()["user_id"] and get_current_user()["role"] != "admin":
        conn.close()
        return jsonify({"error": "Unauthorized"}), 403

    cursor.execute("UPDATE bookings SET status = 'cancelled' WHERE id = ?", (booking_id,))
    conn.commit()
    conn.close()

    return jsonify({"message": "Booking cancelled"}), 200
