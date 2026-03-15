import "../styles/home.css";
import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";

function Home() {
  return (
    <PageTransition>
    <div className="hero">
      {/* Ambient background orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Grid overlay */}
      <div className="grid-overlay" />

      <div className="hero-content">
        <div className="badge">✦ Premium Event Experiences</div>

        <h1 className="hero-title">
          Discover Events<br />
          <span className="gradient-text">with Evenza</span>
        </h1>

        <p className="hero-subtitle">
          Your Gateway to Great Events. Explore, book, and experience
          amazing events effortlessly.
        </p>

        <div className="hero-actions">
          <Link to="/signup">
            <button className="cta-btn">
              <span>Get Started</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </Link>
          <Link to="/login" className="secondary-btn">Sign In</Link>
        </div>

        {/* Floating stats */}
        <div className="stats-row">
          <div className="stat">
            <span className="stat-number">10K+</span>
            <span className="stat-label">Events</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-number">500K+</span>
            <span className="stat-label">Users</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-number">4.9★</span>
            <span className="stat-label">Rating</span>
          </div>
        </div>
      </div>

      {/* Decorative glow ring */}
      <div className="glow-ring" />
    </div>
    </PageTransition>
  );
}

export default Home;
