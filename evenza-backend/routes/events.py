from flask import Blueprint, request, jsonify, session
from database import get_db
from auth_helpers import login_required, admin_required, get_current_user
import os
import uuid

events_bp = Blueprint("events", __name__)

UPLOAD_FOLDER = "uploads"
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "gif"}

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

# ── Get all events ──
@events_bp.route("/", methods=["GET"])
def get_events():
    err = login_required()
    if err: return err

    category = request.args.get("category")
    search   = request.args.get("search")

    conn = get_db()
    cursor = conn.cursor()

    query  = "SELECT * FROM events WHERE 1=1"
    params = []

    if category and category != "all":
        query += " AND category = ?"
        params.append(category)

    if search:
        query += " AND (title LIKE ? OR location LIKE ?)"
        params.extend([f"%{search}%", f"%{search}%"])

    query += " ORDER BY created_at DESC"
    cursor.execute(query, params)
    events = [dict(row) for row in cursor.fetchall()]
    conn.close()

    return jsonify({"events": events}), 200


# ── Get single event ──
@events_bp.route("/<int:event_id>", methods=["GET"])
def get_event(event_id):
    err = login_required()
    if err: return err

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM events WHERE id = ?", (event_id,))
    event = cursor.fetchone()
    conn.close()

    if not event:
        return jsonify({"error": "Event not found"}), 404

    return jsonify({"event": dict(event)}), 200


# ── Create event (admin only) ──
@events_bp.route("/", methods=["POST"])
def create_event():
    err = admin_required()
    if err: return err

    data = request.get_json()
    required = ["title", "category", "date", "time", "location", "venue"]

    for field in required:
        if not data.get(field):
            return jsonify({"error": f"{field} is required"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO events (title, category, date, time, location, venue, price, 
        description, seats, has_seats, image_url, seat_rows, seat_cols, booked_count, available_seats)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data["title"], data["category"], data["date"], data["time"],
        data["location"], data["venue"],
        data.get("price", 0), data.get("description", ""),
        data.get("seats", 100), data.get("has_seats", 1),
        data.get("image_url", ""),
        data.get("seat_rows", 8), data.get("seat_cols", 10), data.get("booked_count", 0),
        data.get("available_seats", 0) 
        ))  
    conn.commit()
    event_id = cursor.lastrowid
    conn.close()

    return jsonify({"message": "Event created", "event_id": event_id}), 201


# ── Update event (admin only) ──
@events_bp.route("/<int:event_id>", methods=["PUT"])
def update_event(event_id):
    err = admin_required()
    if err: return err

    data = request.get_json()
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM events WHERE id = ?", (event_id,))
    if not cursor.fetchone():
        conn.close()
        return jsonify({"error": "Event not found"}), 404

    cursor.execute("""
       UPDATE events SET title=?, category=?, date=?, time=?, location=?, venue=?,
        price=?, description=?, seats=?, has_seats=?, image_url=?,
        seat_rows=?, seat_cols=?, booked_count=?, available_seats=?
        WHERE id=?
    """, (
        data["title"], data["category"], data["date"], data["time"],
        data["location"], data["venue"],
        data.get("price", 0), data.get("description", ""),
        data.get("seats", 100), data.get("has_seats", 1),
        data.get("image_url", ""),
        data.get("seat_rows", 8), data.get("seat_cols", 10), data.get("booked_count", 0),
        event_id
    ))  
    conn.commit()
    conn.close()

    return jsonify({"message": "Event updated"}), 200


# ── Delete event (admin only) ──
@events_bp.route("/<int:event_id>", methods=["DELETE"])
def delete_event(event_id):
    err = admin_required()
    if err: return err

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM events WHERE id = ?", (event_id,))
    conn.commit()
    conn.close()

    return jsonify({"message": "Event deleted"}), 200

# ── Upload image (admin only) ──
@events_bp.route("/upload-image", methods=["POST"])
def upload_image():
    err = admin_required()
    if err: return err

    if "image" not in request.files:
        return jsonify({"error": "No image file provided"}), 400

    file = request.files["image"]

    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    if not allowed_file(file.filename):
        return jsonify({"error": "File type not allowed. Use PNG, JPG, JPEG, WEBP or GIF"}), 400

    # Create uploads folder if it doesn't exist
    if not os.path.exists(UPLOAD_FOLDER):
        os.makedirs(UPLOAD_FOLDER)

    # Generate unique filename
    ext = file.filename.rsplit(".", 1)[1].lower()
    filename = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)

    image_url = f"https://evenza-ss9v.onrender.com/uploads/{filename}"
    return jsonify({"image_url": image_url}), 200
