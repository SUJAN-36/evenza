import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { getStoredUser, clearStoredUser, authAPI } from "../services/api";
import "../styles/navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try { await authAPI.logout(); } catch {}
    clearStoredUser();
    setUser(null);
    setDropdownOpen(false);
    setShowLogoutConfirm(false);
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* ── Logout Confirmation Modal ── */}
      {showLogoutConfirm && (
        <div className="logout-overlay" onClick={() => setShowLogoutConfirm(false)}>
          <div className="logout-modal" onClick={(e) => e.stopPropagation()}>
            <div className="logout-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="#00e5ff" strokeWidth="1.5" strokeLinecap="round"/>
                <polyline points="16 17 21 12 16 7" stroke="#00e5ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="21" y1="12" x2="9" y2="12" stroke="#00e5ff" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <h3 className="logout-title">Logging out?</h3>
            <p className="logout-subtitle">You'll need to sign in again to access your bookings and saved events.</p>
            <div className="logout-actions">
              <button className="logout-cancel-btn" onClick={() => setShowLogoutConfirm(false)}>
                Cancel
              </button>
              <button className="logout-confirm-btn" onClick={handleLogout}>
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="navbar">
        <div className="navbar-inner">

          {/* Logo */}
          <Link to={user ? "/events" : "/"} className="navbar-logo">
            <span className="navbar-logo-icon">✦</span>
            <span className="navbar-logo-text">Evenza</span>
          </Link>

          {/* Nav links */}
          <div className="navbar-links">
            {user ? (
              <>
                <Link to="/events" className={`navbar-link ${isActive("/events") ? "active" : ""}`}>Events</Link>
                <Link to="/about" className={`navbar-link ${isActive("/about") ? "active" : ""}`}>About</Link>
                {user.role === "admin" && (
                  <Link to="/admin" className={`navbar-link ${isActive("/admin") ? "active" : ""}`}>Admin</Link>
                )}
              </>
            ) : (
              <>
                <Link to="/" className={`navbar-link ${isActive("/") ? "active" : ""}`}>Home</Link>
                <Link to="/about" className={`navbar-link ${isActive("/about") ? "active" : ""}`}>About</Link>
              </>
            )}
          </div>

          {/* Auth */}
          <div className="navbar-auth">
            {user ? (
              <div className="profile-wrapper" ref={dropdownRef}>
                <button className="profile-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
                  <div className="profile-avatar">{user.name?.charAt(0).toUpperCase()}</div>
                  <span className="navbar-profile-name">{user.name?.split(" ")[0]}</span>
                  <svg className={`profile-chevron ${dropdownOpen ? "open" : ""}`} width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="profile-dropdown">
                    <div className="dropdown-header">
                      <p className="dropdown-name">{user.name}</p>
                      <p className="dropdown-email">{user.email}</p>
                      {user.role === "admin" && <span className="dropdown-role-badge">Admin</span>}
                    </div>
                    <div className="dropdown-divider" />
                    <button className="dropdown-item" onClick={() => { navigate("/profile"); setDropdownOpen(false); }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="1.5"/>
                        <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="1.5"/>
                      </svg>
                      Profile
                    </button>
                    <button className="dropdown-item" onClick={() => { navigate("/events"); setDropdownOpen(false); }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                        <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="1.5"/>
                      </svg>
                      Browse Events
                    </button>
                    <button className="dropdown-item" onClick={() => { navigate("/my-bookings"); setDropdownOpen(false); }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <path d="M20 12V22H4V12" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M22 7H2v5h20V7z" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M12 22V7" stroke="currentColor" strokeWidth="1.5"/>
                      </svg>
                      My Bookings
                    </button>
                    <button className="dropdown-item" onClick={() => { navigate("/saved"); setDropdownOpen(false); }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                          stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Saved Events
                    </button>
                    {user.role === "admin" && (
                      <button className="dropdown-item" onClick={() => { navigate("/admin"); setDropdownOpen(false); }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                          <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                          <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                          <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                          <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                        </svg>
                        Admin Dashboard
                      </button>
                    )}
                    <div className="dropdown-divider" />
                    <button className="dropdown-item logout" onClick={() => { setDropdownOpen(false); setShowLogoutConfirm(true); }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="1.5"/>
                        <polyline points="16 17 21 12 16 7" stroke="currentColor" strokeWidth="1.5"/>
                        <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="1.5"/>
                      </svg>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="navbar-signin">Sign In</Link>
                <Link to="/signup" className="navbar-cta">Get Started</Link>
              </>
            )}
          </div>

        </div>
      </nav>
    </>
  );
}

export default Navbar;
