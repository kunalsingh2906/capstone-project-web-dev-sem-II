import { useSelector, useDispatch } from "react-redux";
import { toggleTheme } from "../store/themeSlice";
import { useState, useEffect } from "react";

const PAGE_TITLES = {
  dashboard: "Dashboard Overview",
  air: "Air Quality Monitor",
  traffic: "Traffic Management",
  water: "Water Supply",
  energy: "Energy Grid",
  complaints: "Citizen Complaints",
};

export default function Topbar({ activePage }) {
  const dispatch = useDispatch();
  const { isDark } = useSelector(s => s.theme);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="topbar">
      <div>
        <h1 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)" }}>
          {PAGE_TITLES[activePage] || "Dashboard"}
        </h1>
        <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
          {time.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        {/* Live clock */}
        <div style={{
          fontFamily: "monospace",
          fontSize: "0.875rem",
          color: "#3b82f6",
          background: "rgba(59,130,246,0.1)",
          padding: "0.35rem 0.75rem",
          borderRadius: 6,
          fontWeight: 600,
        }}>
          🕐 {time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </div>

        {/* Live indicator */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "#22c55e",
            boxShadow: "0 0 8px #22c55e",
          }} />
          <span style={{ fontSize: "0.75rem", color: "#22c55e", fontWeight: 600 }}>LIVE</span>
        </div>

        {/* Dark mode toggle */}
        <button
          onClick={() => dispatch(toggleTheme())}
          style={{
            padding: "0.4rem 0.75rem",
            borderRadius: 8,
            border: "1px solid var(--bg-border)",
            background: "transparent",
            cursor: "pointer",
            fontSize: "1rem",
            transition: "all 0.2s",
            color: "var(--text-primary)",
          }}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? "☀️" : "🌙"}
        </button>
      </div>
    </div>
  );
}
