from flask import Blueprint, request, jsonify
from database import get_db
from auth_helpers import admin_required, get_current_user

users_bp = Blueprint("users", __name__)

# ── Get all users (admin only) ──
@users_bp.route("/", methods=["GET"])
def get_users():
    err = admin_required()
    if err: return err

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC")
    users = [dict(row) for row in cursor.fetchall()]
    conn.close()

    return jsonify({"users": users}), 200


# ── Update user role (admin only) ──
@users_bp.route("/<int:user_id>/role", methods=["PUT"])
def update_role(user_id):
    err = admin_required()
    if err: return err

    data = request.get_json()
    role = data.get("role")

    if role not in ["user", "admin"]:
        return jsonify({"error": "Role must be 'user' or 'admin'"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE users SET role = ? WHERE id = ?", (role, user_id))
    conn.commit()
    conn.close()

    return jsonify({"message": f"User role updated to {role}"}), 200


# ── Delete user (admin only) ──
@users_bp.route("/<int:user_id>", methods=["DELETE"])
def delete_user(user_id):
    err = admin_required()
    if err: return err

    if user_id == get_current_user()["user_id"]:
        return jsonify({"error": "Cannot delete your own account"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()

    return jsonify({"message": "User deleted"}), 200
