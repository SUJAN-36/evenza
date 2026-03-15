from flask import Blueprint, request, jsonify
from database import get_db
from auth_helpers import login_required, get_current_user
import hashlib

profile_bp = Blueprint("profile", __name__)

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

# ── Get profile info ──
@profile_bp.route("/", methods=["GET"])
def get_profile():
    err = login_required()
    if err: return err

    user = get_current_user()
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT id, name, email, role, created_at FROM users WHERE id = ?", (user["user_id"],))
    u = cursor.fetchone()
    if not u:
        conn.close()
        return jsonify({"error": "User not found"}), 404

    # Total spent from confirmed bookings
    cursor.execute("""
        SELECT COALESCE(SUM(total_amount), 0) as total_spent,
               COUNT(*) as total_bookings
        FROM bookings
        WHERE user_id = ? AND status = 'confirmed'
    """, (user["user_id"],))
    stats = cursor.fetchone()
    conn.close()

    return jsonify({
        "id": u["id"],
        "name": u["name"],
        "email": u["email"],
        "role": u["role"],
        "created_at": u["created_at"],
        "total_spent": stats["total_spent"],
        "total_bookings": stats["total_bookings"],
    }), 200


# ── Update name ──
@profile_bp.route("/name", methods=["PUT"])
def update_name():
    err = login_required()
    if err: return err

    user = get_current_user()
    data = request.get_json()
    name = data.get("name", "").strip()

    if not name:
        return jsonify({"error": "Name cannot be empty"}), 400
    if len(name) < 2:
        return jsonify({"error": "Name too short"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE users SET name = ? WHERE id = ?", (name, user["user_id"]))
    conn.commit()
    conn.close()
    return jsonify({"message": "Name updated", "name": name}), 200


# ── Change password ──
@profile_bp.route("/password", methods=["PUT"])
def change_password():
    err = login_required()
    if err: return err

    user = get_current_user()
    data = request.get_json()
    old_password = data.get("old_password", "")
    new_password = data.get("new_password", "")

    if not old_password or not new_password:
        return jsonify({"error": "All fields required"}), 400
    if len(new_password) < 6:
        return jsonify({"error": "New password must be at least 6 characters"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT password FROM users WHERE id = ?", (user["user_id"],))
    u = cursor.fetchone()

    if u["password"] != hash_password(old_password):
        conn.close()
        return jsonify({"error": "Current password is incorrect"}), 401

    cursor.execute("UPDATE users SET password = ? WHERE id = ?", (hash_password(new_password), user["user_id"]))
    conn.commit()
    conn.close()
    return jsonify({"message": "Password changed successfully"}), 200
