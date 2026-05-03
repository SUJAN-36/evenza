from flask import Flask, send_from_directory
from flask_cors import CORS
from database import init_db
from routes.auth import auth_bp
from routes.events import events_bp
from routes.bookings import bookings_bp
from routes.users import users_bp
from routes.saved import saved_bp
from routes.profile import profile_bp
import os

app = Flask(__name__)
app.secret_key = "evenza_secret_key_2026"

app.config["SESSION_COOKIE_SAMESITE"] = "None"
app.config["SESSION_COOKIE_SECURE"] = False
app.config["SESSION_COOKIE_HTTPONLY"] = True

CORS(app, supports_credentials=True, resources={r"/*": {"origins": "*"}})

app.register_blueprint(auth_bp,    url_prefix="/api/auth")
app.register_blueprint(events_bp,  url_prefix="/api/events")
app.register_blueprint(bookings_bp,url_prefix="/api/bookings")
app.register_blueprint(users_bp,   url_prefix="/api/users")
app.register_blueprint(saved_bp,   url_prefix="/api/saved")
app.register_blueprint(profile_bp, url_prefix="/api/profile")

@app.route("/uploads/<filename>")
def uploaded_file(filename):
    return send_from_directory("uploads", filename)

if __name__ == "__main__":
    os.makedirs("uploads", exist_ok=True)
    init_db()
    app.run(host="0.0.0.0", port=10000)
