from flask import Blueprint, request, jsonify
from database import get_db
from auth_helpers import login_required, get_current_user

saved_bp = Blueprint("saved", __name__)

# ── Get all saved events for user ──
@saved_bp.route("/", methods=["GET"])
def get_saved():
    err = login_required()
    if err: return err

    user = get_current_user()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT e.*, s.saved_at
        FROM saved_events s
        JOIN events e ON s.event_id = e.id
        WHERE s.user_id = ?
        ORDER BY s.saved_at DESC
    """, (user["user_id"],))
    events = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify({"events": events}), 200


# ── Save an event ──
@saved_bp.route("/<int:event_id>", methods=["POST"])
def save_event(event_id):
    err = login_required()
    if err: return err

    user = get_current_user()
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO saved_events (user_id, event_id) VALUES (?, ?)",
            (user["user_id"], event_id)
        )
        conn.commit()
        conn.close()
        return jsonify({"message": "Event saved"}), 201
    except:
        conn.close()
        return jsonify({"error": "Already saved"}), 409


# ── Unsave an event ──
@saved_bp.route("/<int:event_id>", methods=["DELETE"])
def unsave_event(event_id):
    err = login_required()
    if err: return err

    user = get_current_user()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "DELETE FROM saved_events WHERE user_id = ? AND event_id = ?",
        (user["user_id"], event_id)
    )
    conn.commit()
    conn.close()
    return jsonify({"message": "Event unsaved"}), 200


# ── Get saved event IDs for user (for heart state) ──
@saved_bp.route("/ids", methods=["GET"])
def get_saved_ids():
    err = login_required()
    if err: return err

    user = get_current_user()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT event_id FROM saved_events WHERE user_id = ?",
        (user["user_id"],)
    )
    ids = [row["event_id"] for row in cursor.fetchall()]
    conn.close()
    return jsonify({"ids": ids}), 200
