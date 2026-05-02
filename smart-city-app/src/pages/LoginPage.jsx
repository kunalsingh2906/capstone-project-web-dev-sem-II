import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login, clearError } from "../store/authSlice";

const DEMO_USERS = [
  { email: "admin@smartcity.gov", password: "admin123", role: "Admin", desc: "Full access" },
  { email: "officer@smartcity.gov", password: "officer123", role: "Officer", desc: "Manage complaints" },
  { email: "viewer@smartcity.gov", password: "viewer123", role: "Viewer", desc: "Read only" },
];

export default function LoginPage() {
  const dispatch = useDispatch();
  const { error } = useSelector(s => s.auth);
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate network delay (realistic)
    await new Promise(r => setTimeout(r, 800));
    dispatch(login(form));
    setLoading(false);
  };

  const quickLogin = (user) => {
    dispatch(clearError());
    setForm({ email: user.email, password: user.password });
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg-primary)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "1.5rem",
    }}>
      {/* Background decoration */}
      <div style={{
        position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0,
      }}>
        <div style={{
          position: "absolute", top: "-20%", right: "-10%",
          width: 500, height: 500, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)",
        }} />
        <div style={{
          position: "absolute", bottom: "-20%", left: "-10%",
          width: 400, height: 400, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 70%)",
        }} />
      </div>

      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 420 }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>🏙️</div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
            SmartCity Delhi
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
            Urban Management Dashboard
          </p>
        </div>

        {/* Login Card */}
        <div className="card" style={{ padding: "2rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1.5rem", color: "var(--text-primary)" }}>
            Sign in to your account
          </h2>

          {error && (
            <div className="error-box" style={{ marginBottom: "1rem" }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: "0.4rem", color: "var(--text-secondary)" }}>
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => { setForm(f => ({ ...f, email: e.target.value })); dispatch(clearError()); }}
                placeholder="your@smartcity.gov"
                style={{ width: "100%" }}
              />
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: "0.4rem", color: "var(--text-secondary)" }}>
                Password
              </label>
              <input
                type="password"
                required
                value={form.password}
                onChange={e => { setForm(f => ({ ...f, password: e.target.value })); dispatch(clearError()); }}
                placeholder="••••••••"
                style={{ width: "100%" }}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: "100%", padding: "0.75rem", fontSize: "0.9rem" }}
            >
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          {/* Quick login buttons */}
          <div style={{ marginTop: "1.5rem" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "0.75rem", textAlign: "center" }}>
              Quick Demo Access
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {DEMO_USERS.map(u => (
                <button
                  key={u.email}
                  onClick={() => quickLogin(u)}
                  style={{
                    background: "rgba(59,130,246,0.06)",
                    border: "1px solid rgba(59,130,246,0.15)",
                    borderRadius: 8,
                    padding: "0.5rem 0.875rem",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(59,130,246,0.12)"}
                  onMouseLeave={e => e.currentTarget.style.background = "rgba(59,130,246,0.06)"}
                >
                  <span style={{ fontWeight: 600, color: "#3b82f6", fontSize: "0.8rem" }}>{u.role}</span>
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.75rem" }}>{u.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "1.5rem" }}>
          Smart Cities Mission · Government of India · Delhi Urban Development
        </p>
      </div>
    </div>
  );
}
