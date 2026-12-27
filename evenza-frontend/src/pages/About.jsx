import "../styles/about.css";
import PageTransition from "../components/PageTransition";

function About() {
  return (
    <PageTransition>
    <div className="about-page">
      {/* Background effects */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="grid-overlay" />

      <div className="about-container">

        {/* Hero Section */}
        <div className="about-hero">
          <div className="badge">✦ About Evenza</div>
          <h1 className="about-title">
            Events, <span className="gradient-text">Reimagined</span>
          </h1>
          <p className="about-lead">
            Evenza is a premium event discovery and booking platform built for
            people who love extraordinary experiences. From intimate gatherings
            to large-scale concerts — we make it effortless.
          </p>
        </div>

        {/* Divider */}
        <div className="section-divider" />

        {/* Mission & Vision */}
        <div className="mv-grid">
          <div className="mv-card">
            <div className="mv-icon">🎯</div>
            <h3 className="mv-title">Our Mission</h3>
            <p className="mv-text">
              To connect people with the events that matter most to them —
              making discovery seamless, booking instant, and every experience
              unforgettable.
            </p>
          </div>
          <div className="mv-card">
            <div className="mv-icon">🔭</div>
            <h3 className="mv-title">Our Vision</h3>
            <p className="mv-text">
              A world where anyone, anywhere can find and attend the events
              that inspire them — breaking barriers between great experiences
              and the people who deserve them.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="section-divider" />

        {/* Contact */}
        <div className="contact-section">
          <h2 className="contact-title">Get in Touch</h2>
          <p className="contact-subtitle">
            Have questions or want to partner with us? We'd love to hear from you.
          </p>

          <div className="contact-cards">
            <a href="mailto:hello@evenza.com" className="contact-card">
              <div className="contact-card-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="1.5"/>
                  <polyline points="22,6 12,13 2,6" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              </div>
              <div>
                <p className="contact-card-label">Email Us</p>
                <p className="contact-card-value">hello@evenza.com</p>
              </div>
            </a>

            <a href="tel:+919945653790" className="contact-card">
              <div className="contact-card-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.59 1.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.78a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              </div>
              <div>
                <p className="contact-card-label">Call Us</p>
                <p className="contact-card-value">+91 9945653790</p>
              </div>
            </a>

            <a href="https://twitter.com/GetEvenza" target="_blank" rel="noreferrer" className="contact-card">
              <div className="contact-card-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              </div>
              <div>
                <p className="contact-card-label">Follow Us</p>
                <p className="contact-card-value">@evenza</p>
              </div>
            </a>
          </div>
        </div>

      </div>
    </div>
    </PageTransition>
  );
}

export default About;
