from flask import request, jsonify, session

def get_current_user():
    """Get user from headers (sent by frontend via localStorage)"""
    user_id = request.headers.get("X-User-Id")
    role    = request.headers.get("X-User-Role")
    if user_id:
        return {"user_id": int(user_id), "role": role}
    # Fallback to session
    if "user_id" in session:
        return {"user_id": session["user_id"], "role": session.get("role", "user")}
    return None

def login_required():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Login required"}), 401
    return None

def admin_required():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Login required"}), 401
    if user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403
    return None
