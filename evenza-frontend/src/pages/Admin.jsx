import { useState, useEffect } from "react";
import { eventsAPI, bookingsAPI, usersAPI, uploadImage } from "../services/api";
import "../styles/admin.css";
import PageTransition from "../components/PageTransition";

const emptyEvent = { 
  title: "", category: "concert", date: "", time: "", location: "", 
  venue: "", price: "", seats: "", available_seats: "", has_seats: 1, 
  seat_rows: 8, seat_cols: 10, description: "", image_url: "" 
};
// ── Icons ──
const icons = {
  overview: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/></svg>,
  events:   <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/><line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="1.5"/><line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="1.5"/><line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="1.5"/></svg>,
  bookings: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="1.5"/><polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="1.5"/></svg>,
  users:    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="1.5"/><circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.5"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="1.5"/></svg>,
};

// ── Stat Card ──
function StatCard({ label, value, icon, color }) {
  return (
    <PageTransition>
    <div className="stat-card">
      <div className="stat-card-icon" style={{ background: `${color}15`, color }}>{icon}</div>
      <div>
        <p className="stat-card-value">{value}</p>
        <p className="stat-card-label">{label}</p>
      </div>
    </div>
    </PageTransition>
  );
}

// ── Overview ──
function Overview() {
  const [stats, setStats] = useState({ totalEvents: 0, totalBookings: 0, totalUsers: 0, totalRevenue: 0 });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [eventsData, bookingsData, usersData] = await Promise.all([
          eventsAPI.getAll(),
          bookingsAPI.all(),
          usersAPI.getAll(),
        ]);
        const revenue = bookingsData.bookings
          .filter((b) => b.status === "confirmed")
          .reduce((sum, b) => sum + b.total_amount, 0);

        setStats({
          totalEvents: eventsData.events.length,
          totalBookings: bookingsData.bookings.length,
          totalUsers: usersData.users.length,
          totalRevenue: revenue,
        });
        setRecentBookings(bookingsData.bookings.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return (
    <div className="section-content">
      <h2 className="section-title">Overview</h2>
      {loading ? <div className="admin-loading"><div className="loading-spinner" /><p>Loading stats...</p></div> : (
        <>
          <div className="stats-grid">
            <StatCard label="Total Events" value={stats.totalEvents} color="#00e5ff"
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/><line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="1.5"/></svg>} />
            <StatCard label="Total Bookings" value={stats.totalBookings} color="#a78bfa"
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="1.5"/><polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="1.5"/></svg>} />
            <StatCard label="Total Users" value={stats.totalUsers} color="#34d399"
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="1.5"/><circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.5"/></svg>} />
            <StatCard label="Total Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} color="#fb923c"
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><line x1="12" y1="1" x2="12" y2="23" stroke="currentColor" strokeWidth="1.5"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke="currentColor" strokeWidth="1.5"/></svg>} />
          </div>

          <h3 className="subsection-title">Recent Bookings</h3>
          <div className="table-wrapper">
            <table className="admin-table">
              <thead><tr><th>Booking ID</th><th>User</th><th>Event</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="mono">{b.booking_ref}</td>
                    <td>{b.user_name}</td>
                    <td>{b.event_title}</td>
                    <td>{b.total_amount === 0 ? "Free" : `₹${b.total_amount.toLocaleString()}`}</td>
                    <td><span className={`status-badge ${b.status}`}>{b.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

// ── Events Section ──
function EventsSection() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyEvent);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    try {
      const data = await eventsAPI.getAll();
      setEvents(data.events);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event) => {
    setEditingId(event.id);
    setForm({ ...event });
    setImagePreview(event.image_url || "");
    setImageFile(null);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this event?")) return;
    try {
      await eventsAPI.delete(id);
      setEvents(events.filter((e) => e.id !== id));
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setForm((prev) => ({ ...prev, image_url: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    setError("");
    let finalForm = { ...form };

    if (imageFile) {
      try {
        const data = await uploadImage(imageFile);
        finalForm.image_url = data.image_url;
      } catch (err) {
        alert("Image upload failed: " + err.message);
        setUploading(false);
        return;
      }
    }

    try {
      if (editingId) {
        await eventsAPI.update(editingId, finalForm);
      } else {
        await eventsAPI.create(finalForm);
      }
      await fetchEvents();
      setShowForm(false);
      setEditingId(null);
      setForm(emptyEvent);
      setImageFile(null);
      setImagePreview("");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="section-content">
      <div className="section-header-row">
        <h2 className="section-title">Events</h2>
        <button className="admin-add-btn" onClick={() => { setShowForm(true); setEditingId(null); setForm(emptyEvent); setImagePreview(""); setImageFile(null); }}>
          + Add Event
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {showForm && (
        <div className="admin-form-card">
          <h3 className="form-title">{editingId ? "Edit Event" : "Create New Event"}</h3>
          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Title</label>
                <input className="form-input" placeholder="Event title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-input form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="concert">Concert</option>
                  <option value="sports">Sports</option>
                  <option value="online">Online</option>
                  <option value="others">Others</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="form-input" placeholder="Mar 15, 2026" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Time</label>
                <input className="form-input" placeholder="7:00 PM" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input className="form-input" placeholder="City, Country" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Venue</label>
                <input className="form-input" placeholder="Stadium / Hall name" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹)</label>
                <input className="form-input" type="number" placeholder="0 for free" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div className="form-group">
              <label className="form-label">Rows</label>
              <input className="form-input" type="number" placeholder="8"
                value={form.seat_rows} onChange={(e) => setForm({ ...form, seat_rows: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Columns</label>
              <input className="form-input" type="number" placeholder="10"
                value={form.seat_cols} onChange={(e) => setForm({ ...form, seat_cols: e.target.value })} />
            </div>

            <div className="form-group">
            <label className="form-label">Available Seats</label>
            <input className="form-input" type="number" placeholder="55"
              value={form.available_seats} onChange={(e) => setForm({ ...form, available_seats: e.target.value })} required />
          </div>
              <div className="form-group">
                <label className="form-label">Seat Selection</label>
                <select className="form-input form-select" value={form.has_seats} onChange={(e) => setForm({ ...form, has_seats: parseInt(e.target.value) })}>
                  <option value={1}>Yes (seat grid)</option>
                  <option value={0}>No (quantity only)</option>
                </select>
              </div>
              <div className="form-group form-group-full">
                <label className="form-label">Event Image</label>
                <div className="image-upload-wrapper">
                  {imagePreview && (
                    <div className="image-preview">
                      <img src={imagePreview} alt="Preview" />
                      <button type="button" className="image-remove-btn" onClick={() => { setImagePreview(""); setImageFile(null); setForm((p) => ({ ...p, image_url: "" })); }}>✕</button>
                    </div>
                  )}
                  <label className="image-upload-btn">
                    📁 Choose from device
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageChange} />
                  </label>
                  <div className="image-or-divider"><span>or paste URL</span></div>
                  <input className="form-input" placeholder="https://example.com/image.jpg"
                    value={imageFile ? "" : form.image_url} disabled={!!imageFile}
                    onChange={(e) => { setForm({ ...form, image_url: e.target.value }); setImagePreview(e.target.value); }} />
                </div>
              </div>
              <div className="form-group form-group-full">
                <label className="form-label">Description</label>
                <textarea className="form-input form-textarea" placeholder="Event description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="form-cancel-btn" onClick={() => { setShowForm(false); setEditingId(null); }}>Cancel</button>
              <button type="submit" className="form-submit-btn" disabled={uploading}>
                
                {uploading ? "Saving..." : editingId ? "Save Changes" : "Create Event"}
               
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="admin-loading"><div className="loading-spinner" /><p>Loading events...</p></div> : (
        <div className="table-wrapper">
          <table className="admin-table">
            <thead><tr><th>Image</th><th>Title</th><th>Category</th><th>Date</th><th>Location</th><th>Price</th><th>Seats</th><th>Actions</th></tr></thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>
                    {event.image_url
                      ? <img src={event.image_url} alt="" style={{ width: 48, height: 36, objectFit: "cover", borderRadius: 6, border: "1px solid rgba(255,255,255,0.08)" }} />
                      : <div style={{ width: 48, height: 36, borderRadius: 6, background: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem" }}>🎟️</div>
                    }
                  </td>
                  <td>{event.title}</td>
                  <td><span className="category-pill">{event.category}</span></td>
                  <td>{event.date}</td>
                  <td>{event.location}</td>
                  <td>{event.price === 0 ? "Free" : `₹${Number(event.price).toLocaleString()}`}</td>
                  <td>{event.seats}</td>
                  <td>
                    <div className="action-btns">
                      <button className="action-btn edit" onClick={() => handleEdit(event)}>Edit</button>
                      <button className="action-btn delete" onClick={() => handleDelete(event.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Bookings Section ──
function BookingsSection() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingsAPI.all()
      .then((data) => setBookings(data.bookings))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="section-content">
      <h2 className="section-title">Bookings</h2>
      {loading ? <div className="admin-loading"><div className="loading-spinner" /><p>Loading bookings...</p></div> : (
        <div className="table-wrapper">
          <table className="admin-table">
            <thead><tr><th>Booking ID</th><th>User</th><th>Event</th><th>Date</th><th>Amount</th><th>Payment</th><th>Status</th></tr></thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="mono">{b.booking_ref}</td>
                  <td>{b.user_name}<br /><span style={{ fontSize: "0.75rem", color: "#334155" }}>{b.user_email}</span></td>
                  <td>{b.event_title}</td>
                  <td>{new Date(b.booking_date).toLocaleDateString()}</td>
                  <td>{b.total_amount === 0 ? "Free" : `₹${b.total_amount.toLocaleString()}`}</td>
                  <td style={{ textTransform: "capitalize" }}>{b.payment_method}</td>
                  <td><span className={`status-badge ${b.status}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {bookings.length === 0 && <p style={{ textAlign: "center", color: "#334155", padding: "40px", fontSize: "0.85rem" }}>No bookings yet.</p>}
        </div>
      )}
    </div>
  );
}

// ── Users Section ──
function UsersSection() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersAPI.getAll()
      .then((data) => setUsers(data.users))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleRoleToggle = async (user) => {
    const newRole = user.role === "admin" ? "user" : "admin";
    if (!window.confirm(`Change ${user.name}'s role to ${newRole}?`)) return;
    try {
      await usersAPI.updateRole(user.id, newRole);
      setUsers(users.map((u) => u.id === user.id ? { ...u, role: newRole } : u));
    } catch (err) {
      alert("Failed: " + err.message);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete user ${user.name}? This cannot be undone.`)) return;
    try {
      await usersAPI.delete(user.id);
      setUsers(users.filter((u) => u.id !== user.id));
    } catch (err) {
      alert("Failed: " + err.message);
    }
  };

  return (
    <div className="section-content">
      <h2 className="section-title">Users</h2>
      {loading ? <div className="admin-loading"><div className="loading-spinner" /><p>Loading users...</p></div> : (
        <div className="table-wrapper">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td className="mono">{u.email}</td>
                  <td><span className={`role-badge ${u.role}`}>{u.role}</span></td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-btns">
                      <button className="action-btn edit" onClick={() => handleRoleToggle(u)}>
                        {u.role === "admin" ? "Make User" : "Make Admin"}
                      </button>
                      <button className="action-btn delete" onClick={() => handleDelete(u)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Main Admin ──
function Admin() {
  const [activeSection, setActiveSection] = useState("overview");

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "events",   label: "Events" },
    { id: "bookings", label: "Bookings" },
    { id: "users",    label: "Users" },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case "overview": return <Overview />;
      case "events":   return <EventsSection />;
      case "bookings": return <BookingsSection />;
      case "users":    return <UsersSection />;
      default:         return <Overview />;
    }
  };

  return (
    <div className="admin-page">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="grid-overlay" />

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="sidebar-header">
            <span className="sidebar-logo-icon">✦</span>
            <div>
              <p className="sidebar-title">Admin Panel</p>
              <p className="sidebar-subtitle">Evenza</p>
            </div>
          </div>

          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <button key={item.id}
                className={`sidebar-nav-item ${activeSection === item.id ? "active" : ""}`}
                onClick={() => setActiveSection(item.id)}>
                <span className="nav-item-icon">{icons[item.id]}</span>
                {item.label}
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="sidebar-admin-badge">
              <div className="admin-avatar">A</div>
              <div>
                <p className="admin-name">Admin</p>
                <p className="admin-role">Super Admin</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="admin-main">{renderSection()}</main>
      </div>
    </div>
  );
}

export default Admin;
