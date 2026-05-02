import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, Legend } from "recharts";
import { generateAQI, getAQIStatus, zones } from "../utils/data";

const historicalData = () =>
  Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2, "0")}:00`,
    aqi: Math.floor(Math.random() * 150) + 30,
    pm25: Math.floor(Math.random() * 80) + 10,
  }));

export default function AirQualityPage() {
  const [currentAqi, setCurrentAqi] = useState(generateAQI());
  const [history] = useState(historicalData());
  const [zoneData, setZoneData] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);

  useEffect(() => {
    const data = zones.map(z => ({
      ...z,
      aqi: Math.floor(Math.random() * 180) + 30,
      pm25: (Math.random() * 80 + 10).toFixed(1),
    }));
    setZoneData(data);
  }, []);

  // Refresh current AQI every 10 seconds
  useEffect(() => {
    const t = setInterval(() => setCurrentAqi(generateAQI()), 10000);
    return () => clearInterval(t);
  }, []);

  const status = getAQIStatus(currentAqi.aqi);

  return (
    <div className="page-content fade-in">
      {/* Main AQI Display */}
      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
        <div className="card" style={{ textAlign: "center", padding: "2rem 1.5rem" }}>
          <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.5rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Current AQI — New Delhi
          </div>
          <div style={{
            fontSize: "5rem",
            fontWeight: 900,
            color: status.color,
            lineHeight: 1,
            margin: "1rem 0",
            textShadow: `0 0 30px ${status.color}44`,
          }}>
            {currentAqi.aqi}
          </div>
          <div className={`badge ${status.badge}`} style={{ fontSize: "0.9rem", padding: "0.4rem 1rem" }}>
            {status.label}
          </div>
          <div style={{ marginTop: "1.5rem", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
            Updated: {currentAqi.updatedAt}
          </div>

          {/* AQI scale */}
          <div style={{ marginTop: "1.5rem" }}>
            {[
              { label: "Good", range: "0–50", color: "#22c55e" },
              { label: "Moderate", range: "51–100", color: "#eab308" },
              { label: "Sensitive", range: "101–150", color: "#f97316" },
              { label: "Unhealthy", range: "151–200", color: "#ef4444" },
              { label: "Very Bad", range: "201+", color: "#7c3aed" },
            ].map(s => (
              <div key={s.label} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", padding: "0.3rem 0", borderBottom: "1px solid var(--bg-border)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: s.color }} />
                  <span style={{ color: "var(--text-primary)" }}>{s.label}</span>
                </div>
                <span style={{ color: "var(--text-secondary)" }}>{s.range}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 24hr trend */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem" }}>
            📈 24-Hour AQI Trend
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={history}>
              <XAxis
                dataKey="hour"
                tick={{ fontSize: 10, fill: "var(--text-secondary)" }}
                axisLine={false}
                tickLine={false}
                interval={3}
              />
              <YAxis hide domain={[0, 250]} />
              <Tooltip
                contentStyle={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--bg-border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Line type="monotone" dataKey="aqi" stroke="#3b82f6" strokeWidth={2} dot={false} name="AQI" />
              <Line type="monotone" dataKey="pm25" stroke="#f59e0b" strokeWidth={2} dot={false} name="PM2.5" />
            </LineChart>
          </ResponsiveContainer>

          {/* Pollutants */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "0.5rem", marginTop: "1rem" }}>
            {[
              { label: "PM2.5", value: currentAqi.pm25, unit: "µg/m³", limit: 35 },
              { label: "PM10", value: currentAqi.pm10, unit: "µg/m³", limit: 50 },
              { label: "NO₂", value: currentAqi.no2, unit: "µg/m³", limit: 40 },
              { label: "O₃", value: currentAqi.o3, unit: "µg/m³", limit: 60 },
              { label: "CO", value: currentAqi.co, unit: "mg/m³", limit: 1.5 },
            ].map(p => (
              <div key={p.label} style={{
                background: "rgba(59,130,246,0.05)",
                border: "1px solid var(--bg-border)",
                borderRadius: 8,
                padding: "0.625rem",
                textAlign: "center",
              }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>{p.label}</div>
                <div style={{
                  fontWeight: 800,
                  fontSize: "1rem",
                  color: parseFloat(p.value) > p.limit ? "#ef4444" : "#22c55e",
                }}>
                  {p.value}
                </div>
                <div style={{ fontSize: "0.65rem", color: "var(--text-secondary)" }}>{p.unit}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Zone-wise AQI */}
      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem" }}>
          🗺️ Zone-wise Air Quality — Delhi
        </h3>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Zone</th>
                <th>Type</th>
                <th>AQI</th>
                <th>PM2.5 (µg/m³)</th>
                <th>Status</th>
                <th>AQI Bar</th>
              </tr>
            </thead>
            <tbody>
              {zoneData.map(z => {
                const s = getAQIStatus(z.aqi);
                return (
                  <tr key={z.id} onClick={() => setSelectedZone(z)} style={{ cursor: "pointer" }}>
                    <td style={{ fontWeight: 600 }}>{z.name}</td>
                    <td>
                      <span className={`badge ${z.type === "industrial" ? "badge-red" : z.type === "commercial" ? "badge-yellow" : "badge-green"}`}>
                        {z.type}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: s.color }}>{z.aqi}</td>
                    <td>{z.pm25}</td>
                    <td><span className={`badge ${s.badge}`}>{s.label}</span></td>
                    <td>
                      <div style={{ width: 100, background: "var(--bg-border)", borderRadius: 4, height: 8 }}>
                        <div style={{
                          width: `${Math.min((z.aqi / 300) * 100, 100)}%`,
                          background: s.color,
                          height: "100%",
                          borderRadius: 4,
                          transition: "width 0.5s ease",
                        }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
