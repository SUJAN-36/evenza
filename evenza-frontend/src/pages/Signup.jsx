import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI, setStoredUser } from "../services/api";
import "../styles/auth.css";
import PageTransition from "../components/PageTransition";
import { motion, AnimatePresence } from "framer-motion";

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", password: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [buttonState, setButtonState] = useState("idle");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });

    setError("");

    if (buttonState !== "idle") {
      setButtonState("idle");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setButtonState("loading");
    setError("");

    if (formData.password !== formData.confirm) {
      setError("Passwords do not match");
      setButtonState("idle");
      return;
    }

    try {
      const data = await authAPI.signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      setStoredUser(data.user);

      setButtonState("success");

      setTimeout(() => {
        navigate("/events");
      }, 900);

    } catch (err) {
      setError(err.message);
      setButtonState("idle");
    }
  };

  const getStrength = (pwd) => {
    if (!pwd) return { level: 0, label: "" };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return { level: score, label: ["", "Weak", "Fair", "Good", "Strong"][score] };
  };

  const strength = getStrength(formData.password);

  return (
    <PageTransition>
    <div className="auth-page">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="grid-overlay" />

      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">Join Evenza and start exploring</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <AnimatePresence>
            {error && (
              <motion.div
                className="auth-error"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  x: [0, -4, 4, -2, 2, 0],
                }}
                exit={{
                  opacity: 0,
                }}
                transition={{
                  duration: 0.35,
                  ease: "easeOut",
                }}
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="field-group">
            <label className="field-label">Full Name</label>
            <div className="field-wrapper">
              <svg className="field-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="1.5"/>
                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              <input type="text" name="name" placeholder="John Doe"
                className="field-input" value={formData.name} onChange={handleChange} required />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Email</label>
            <div className="field-wrapper">
              <svg className="field-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="1.5"/>
                <polyline points="22,6 12,13 2,6" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              <input type="email" name="email" placeholder="you@example.com"
                className="field-input" value={formData.email} onChange={handleChange} required />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Password</label>
            <div className="field-wrapper">
              <svg className="field-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              <input type={showPassword ? "text" : "password"} name="password" placeholder="••••••••"
                className="field-input" value={formData.password} onChange={handleChange} required />
              <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" stroke="currentColor" strokeWidth="1.5"/>
                    <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="1.5"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="1.5"/>
                    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/>
                  </svg>
                )}
              </button>
            </div>
            {formData.password && (
              <div className="strength-bar-wrapper">
                <div className="strength-bar">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`strength-segment ${i <= strength.level ? `level-${strength.level}` : ""}`} />
                  ))}
                </div>
                <span className={`strength-label level-${strength.level}`}>{strength.label}</span>
              </div>
            )}
          </div>

          <div className="field-group">
            <label className="field-label">Confirm Password</label>
            <div className="field-wrapper">
              <svg className="field-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              <input type="password" name="confirm" placeholder="••••••••"
                className={`field-input ${formData.confirm && formData.confirm !== formData.password ? "input-error" : ""}`}
                value={formData.confirm} onChange={handleChange} required />
            </div>
            {formData.confirm && formData.confirm !== formData.password && (
              <span className="error-msg">Passwords do not match</span>
            )}
          </div>

          <button
            type="submit"
            className={`auth-btn ${buttonState}`}
            disabled={buttonState !== "idle"}
          >
            {buttonState === "success" ? (

              <svg
                className="success-check"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M5 13l4 4L19 7"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

            ) : buttonState === "loading" ? (

              <div className="evenza-loader">
                <span></span>
                <span></span>
                <span></span>
              </div>

            ) : (

              <>
                <span>Create Account</span>

                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </>

            )}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{" "}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>
    </div>
    </PageTransition>
  );
}

export default Signup;
