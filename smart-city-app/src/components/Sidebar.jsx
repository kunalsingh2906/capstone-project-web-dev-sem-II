import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store/authSlice";

const navItems = [
  { icon: "🏙️", label: "Dashboard", id: "dashboard" },
  { icon: "🌫️", label: "Air Quality", id: "air" },
  { icon: "🚦", label: "Traffic", id: "traffic" },
  { icon: "💧", label: "Water", id: "water" },
  { icon: "⚡", label: "Energy", id: "energy" },
  { icon: "📋", label: "Complaints", id: "complaints" },
];

export default function Sidebar({ activePage, setActivePage }) {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);

  return (
    <div className="sidebar">
      {/* Logo */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <span style={{ fontSize: "1.5rem" }}>🏙️</span>
          <span style={{ fontWeight: 800, fontSize: "1rem", color: "#3b82f6" }}>SmartCity</span>
        </div>
        <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", paddingLeft: "2rem" }}>
          Delhi Urban Dashboard
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        {navItems.map(item => (
          <div
            key={item.id}
            className={`sidebar-link ${activePage === item.id ? "active" : ""}`}
            onClick={() => setActivePage(item.id)}
          >
            <span style={{ fontSize: "1rem" }}>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </nav>

      {/* User info */}
      <div style={{ borderTop: "1px solid var(--bg-border)", paddingTop: "1rem", marginTop: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "0.75rem" }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: "linear-gradient(135deg, #3b82f6, #2563eb)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 700, fontSize: "0.875rem", color: "white", flexShrink: 0,
          }}>
            {user?.name?.charAt(0) || "U"}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {user?.name || "User"}
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", textTransform: "capitalize" }}>
              {user?.role || "viewer"}
            </div>
          </div>
        </div>
        <button
          onClick={() => dispatch(logout())}
          style={{
            width: "100%",
            padding: "0.5rem",
            borderRadius: 8,
            border: "1px solid var(--bg-border)",
            background: "transparent",
            color: "var(--text-secondary)",
            fontSize: "0.8rem",
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "all 0.2s",
          }}
          onMouseEnter={e => { e.target.style.background = "rgba(239,68,68,0.1)"; e.target.style.color = "#ef4444"; e.target.style.borderColor = "rgba(239,68,68,0.3)"; }}
          onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.color = "var(--text-secondary)"; e.target.style.borderColor = "var(--bg-border)"; }}
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
}
