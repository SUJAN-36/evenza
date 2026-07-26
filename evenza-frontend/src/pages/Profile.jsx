import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getStoredUser, setStoredUser } from "../services/api";
import "../styles/profile.css";
import PageTransition from "../components/PageTransition";

const BASE_URL = "https://sujan36.pythonanywhere.com/api";

function request(method, path, body) {
  const user = getStoredUser();
  const headers = { "Content-Type": "application/json" };
  if (user) {
    headers["X-User-Id"] = user.id;
    headers["X-User-Role"] = user.role;
  }
  return fetch(BASE_URL + path, { method, headers, credentials: "include", body: body ? JSON.stringify(body) : undefined })
    .then(async (r) => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Request failed");
      return data;
    });
}

function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Name edit
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState("");
  const [nameLoading, setNameLoading] = useState(false);
  const [nameMsg, setNameMsg] = useState(null);

  // Password
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  useEffect(() => {
    request("GET", "/profile/")
      .then((data) => { setProfile(data); setNewName(data.name); })
      .catch(() => navigate("/login"))
      .finally(() => setLoading(false));
  }, []);

  const handleNameSave = async () => {
    if (!newName.trim()) return;
    setNameLoading(true);
    setNameMsg(null);
    try {
      await request("PUT", "/profile/name", { name: newName.trim() });
      setProfile((p) => ({ ...p, name: newName.trim() }));
      // Update localStorage too
      const stored = getStoredUser();
      setStoredUser({ ...stored, name: newName.trim() });
      setNameMsg({ type: "success", text: "Name updated!" });
      setEditingName(false);
    } catch (err) {
      setNameMsg({ type: "error", text: err.message });
    } finally {
      setNameLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    setPwMsg(null);
    if (!oldPassword || !newPassword || !confirmPassword) {
      setPwMsg({ type: "error", text: "All fields are required" }); return;
    }
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: "error", text: "New passwords don't match" }); return;
    }
    if (newPassword.length < 6) {
      setPwMsg({ type: "error", text: "Password must be at least 6 characters" }); return;
    }
    setPwLoading(true);
    try {
      await request("PUT", "/profile/password", { old_password: oldPassword, new_password: newPassword });
      setPwMsg({ type: "success", text: "Password changed successfully!" });
      setOldPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch (err) {
      setPwMsg({ type: "error", text: err.message });
    } finally {
      setPwLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });
  };

  if (loading) return (
    <div className="profile-page">
      <div className="profile-loading">
        <div className="loading-spinner" />
        <p>Loading profile...</p>
      </div>
    </div>
  );

  return (
    <PageTransition>
    <div className="profile-page">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="grid-overlay" />

      <div className="profile-container">
        <button className="back-btn" onClick={() => navigate("/events")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M5 12l7 7M5 12l7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back to Events
        </button>

        {/* ── Header ── */}
        <div className="profile-hero">
          <div className="profile-avatar-large">
            {profile.name?.charAt(0).toUpperCase()}
          </div>
          <div className="profile-hero-info">
            <h1 className="profile-name">{profile.name}</h1>
            <p className="profile-email">{profile.email}</p>
            <span className={`profile-role-badge ${profile.role}`}>{profile.role}</span>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="profile-stats">
          <div className="stat-card">
            <span className="stat-value">₹{Number(profile.total_spent).toLocaleString()}</span>
            <span className="stat-label">Total Spent</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{profile.total_bookings}</span>
            <span className="stat-label">Bookings Made</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{formatDate(profile.created_at).split(" ")[2]}</span>
            <span className="stat-label">Member Since</span>
          </div>
        </div>

        <div className="profile-grid">

          {/* ── Account Info ── */}
          <div className="profile-card">
            <h2 className="profile-card-title">Account Info</h2>
            <div className="info-rows">
              <div className="info-row">
                <span className="info-label">Email</span>
                <span className="info-value">{profile.email}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Role</span>
                <span className={`info-value role-${profile.role}`}>{profile.role}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Joined</span>
                <span className="info-value">{formatDate(profile.created_at)}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Total Spent</span>
                <span className="info-value cyan">₹{Number(profile.total_spent).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* ── Edit Name ── */}
          <div className="profile-card">
            <h2 className="profile-card-title">Edit Name</h2>
            <div className="edit-name-section">
              {nameMsg && (
                <div className={`profile-msg ${nameMsg.type}`}>{nameMsg.text}</div>
              )}
              <div className="pfield-group">
                <label className="pfield-label">Display Name</label>
                <input
                  className="pfield-input"
                  value={newName}
                  onChange={(e) => { setNewName(e.target.value); setNameMsg(null); }}
                  placeholder="Your name"
                  disabled={!editingName}
                />
              </div>
              {!editingName ? (
                <button className="profile-btn-outline" onClick={() => setEditingName(true)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="1.5"/>
                  </svg>
                  Edit Name
                </button>
              ) : (
                <div className="btn-row">
                  <button className="profile-btn-ghost" onClick={() => { setEditingName(false); setNewName(profile.name); setNameMsg(null); }}>
                    Cancel
                  </button>
                  <button className="profile-btn-primary" onClick={handleNameSave} disabled={nameLoading}>
                    {nameLoading ? <span className="btn-spinner" /> : "Save Changes"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ── Change Password ── */}
          <div className="profile-card full-width">
            <h2 className="profile-card-title">Change Password</h2>
            {pwMsg && (
              <div className={`profile-msg ${pwMsg.type}`}>{pwMsg.text}</div>
            )}
            <div className="password-fields">
              <div className="pfield-group">
                <label className="pfield-label">Current Password</label>
                <div className="pfield-input-wrapper">
                  <input
                    className="pfield-input"
                    type={showOld ? "text" : "password"}
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="Enter current password"
                  />
                  <button className="eye-btn" onClick={() => setShowOld(!showOld)}>
                    {showOld ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>
              <div className="pw-row">
                <div className="pfield-group">
                  <label className="pfield-label">New Password</label>
                  <div className="pfield-input-wrapper">
                    <input
                      className="pfield-input"
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                    />
                    <button className="eye-btn" onClick={() => setShowNew(!showNew)}>
                      {showNew ? "🙈" : "👁️"}
                    </button>
                  </div>
                </div>
                <div className="pfield-group">
                  <label className="pfield-label">Confirm New Password</label>
                  <div className="pfield-input-wrapper">
                    <input
                      className="pfield-input"
                      type={showNew ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                    />
                  </div>
                </div>
              </div>
              <button className="profile-btn-primary" onClick={handlePasswordChange} disabled={pwLoading}>
                {pwLoading ? <span className="btn-spinner" /> : "Change Password"}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
    </PageTransition>
  );
}

export default Profile;
