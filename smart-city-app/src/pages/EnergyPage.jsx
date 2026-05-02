import { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { generateEnergyData } from "../utils/data";

const energySources = [
  { name: "Solar", value: 34, color: "#f59e0b" },
  { name: "Grid", value: 42, color: "#3b82f6" },
  { name: "Wind", value: 15, color: "#22c55e" },
  { name: "Gas", value: 9, color: "#8b5cf6" },
];

const gridZones = [
  { zone: "North Delhi", load: 87, capacity: 120, status: "Normal" },
  { zone: "South Delhi", load: 115, capacity: 120, status: "High" },
  { zone: "East Delhi", load: 62, capacity: 100, status: "Normal" },
  { zone: "West Delhi", load: 95, capacity: 100, status: "High" },
  { zone: "Central Delhi", load: 78, capacity: 90, status: "Normal" },
];

export default function EnergyPage() {
  const [data] = useState(generateEnergyData());

  const totalConsumption = data.reduce((s, d) => s + d.consumption, 0);
  const totalSolar = data.reduce((s, d) => s + d.solar, 0);
  const solarPercent = ((totalSolar / totalConsumption) * 100).toFixed(1);

  return (
    <div className="page-content fade-in">
      {/* KPIs */}
      <div className="grid-4" style={{ marginBottom: "1.25rem" }}>
        {[
          { label: "Today's Consumption", value: `${totalConsumption} MW`, icon: "⚡", color: "#3b82f6" },
          { label: "Solar Generation", value: `${totalSolar} MW`, icon: "☀️", color: "#f59e0b" },
          { label: "Solar Share", value: `${solarPercent}%`, icon: "🌱", color: "#22c55e" },
          { label: "Grid Zones", value: `${gridZones.length} active`, icon: "🔌", color: "#8b5cf6" },
        ].map(k => (
          <div key={k.label} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>{k.label}</div>
                <div style={{ fontWeight: 800, fontSize: "1.4rem", color: k.color }}>{k.value}</div>
              </div>
              <span style={{ fontSize: "1.75rem" }}>{k.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "1rem", marginBottom: "1.25rem" }}>
        {/* Area Chart */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem" }}>
            ⚡ Energy Flow — Today
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="hour" tick={{ fontSize: 11, fill: "var(--text-secondary)" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--bg-border)", borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="consumption" stroke="#3b82f6" fill="url(#g1)" strokeWidth={2} name="Total (MW)" />
              <Area type="monotone" dataKey="solar" stroke="#f59e0b" fill="url(#g2)" strokeWidth={2} name="Solar (MW)" />
              <Area type="monotone" dataKey="grid" stroke="#22c55e" fill="url(#g3)" strokeWidth={2} name="Grid (MW)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="card" style={{ textAlign: "center" }}>
          <h3 style={{ fontWeight: 700, marginBottom: "0.75rem", fontSize: "0.9rem" }}>
            🔋 Energy Mix
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={energySources} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value">
                {energySources.map((s, i) => (
                  <Cell key={i} fill={s.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--bg-border)", borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {energySources.map(s => (
              <div key={s.name} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: s.color }} />
                  <span style={{ color: "var(--text-secondary)" }}>{s.name}</span>
                </div>
                <span style={{ fontWeight: 700, color: s.color }}>{s.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grid zones */}
      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem" }}>
          🔌 Grid Zone Load Status
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
          {gridZones.map(z => {
            const pct = Math.round((z.load / z.capacity) * 100);
            const isHigh = z.status === "High";
            return (
              <div key={z.zone}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.375rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ fontWeight: 600, fontSize: "0.875rem", color: "var(--text-primary)" }}>{z.zone}</span>
                    <span className={`badge ${isHigh ? "badge-red" : "badge-green"}`}>{z.status}</span>
                  </div>
                  <span style={{ fontSize: "0.8rem", color: isHigh ? "#ef4444" : "#22c55e", fontWeight: 700 }}>
                    {z.load} / {z.capacity} MW ({pct}%)
                  </span>
                </div>
                <div style={{ background: "var(--bg-border)", borderRadius: 6, height: 10 }}>
                  <div style={{
                    width: `${pct}%`,
                    background: pct > 90 ? "#ef4444" : pct > 75 ? "#eab308" : "#22c55e",
                    height: "100%",
                    borderRadius: 6,
                    transition: "width 0.5s ease",
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
