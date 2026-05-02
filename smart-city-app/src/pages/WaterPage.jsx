import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { generateWaterData } from "../utils/data";

export default function WaterPage() {
  const [data, setData] = useState(generateWaterData());
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const t = setInterval(() => setData(generateWaterData()), 15000);
    return () => clearInterval(t);
  }, []);

  const qualityBadge = (q) => {
    if (q === "Excellent") return "badge-green";
    if (q === "Good") return "badge-blue";
    if (q === "Moderate") return "badge-yellow";
    return "badge-red";
  };

  const totalSupply = data.reduce((s, z) => s + z.supply, 0);
  const totalDemand = data.reduce((s, z) => s + z.demand, 0);
  const avgWastage = (data.reduce((s, z) => s + z.wastage, 0) / data.length).toFixed(1);

  return (
    <div className="page-content fade-in">
      {/* Summary cards */}
      <div className="grid-3" style={{ marginBottom: "1.25rem" }}>
        <div className="card">
          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>Total Supply (MLD)</div>
          <div className="stat-number" style={{ backgroundImage: "linear-gradient(135deg, #06b6d4, #3b82f6)" }}>{totalSupply}</div>
          <div style={{ fontSize: "0.75rem", color: "#22c55e", marginTop: "0.25rem" }}>💧 Megalitres per Day</div>
        </div>
        <div className="card">
          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>Total Demand (MLD)</div>
          <div className="stat-number" style={{ backgroundImage: "linear-gradient(135deg, #8b5cf6, #3b82f6)" }}>{totalDemand}</div>
          <div style={{ fontSize: "0.75rem", color: totalSupply >= totalDemand ? "#22c55e" : "#ef4444", marginTop: "0.25rem" }}>
            {totalSupply >= totalDemand ? "✅ Supply sufficient" : "⚠️ Deficit detected"}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>Avg. Wastage</div>
          <div className="stat-number" style={{ backgroundImage: "linear-gradient(135deg, #f59e0b, #ef4444)" }}>{avgWastage}%</div>
          <div style={{ fontSize: "0.75rem", color: "#f59e0b", marginTop: "0.25rem" }}>⚠️ Target: below 10%</div>
        </div>
      </div>

      {/* Chart */}
      <div className="card" style={{ marginBottom: "1.25rem" }}>
        <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem" }}>
          💧 Supply vs Demand by Zone
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} barGap={4}>
            <XAxis
              dataKey="zone"
              tick={{ fontSize: 10, fill: "var(--text-secondary)" }}
              axisLine={false}
              tickLine={false}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={50}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--bg-border)", borderRadius: 8, fontSize: 12 }}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Bar dataKey="supply" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Supply (MLD)" />
            <Bar dataKey="demand" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Demand (MLD)" />
            <Bar dataKey="wastage" fill="#ef4444" radius={[4, 4, 0, 0]} name="Wastage %" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Zone table */}
      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem" }}>
          🗂️ Zone-wise Water Details
        </h3>
        <table>
          <thead>
            <tr>
              <th>Zone</th>
              <th>Supply (MLD)</th>
              <th>Demand (MLD)</th>
              <th>Wastage %</th>
              <th>pH Level</th>
              <th>Quality</th>
              <th>Coverage</th>
            </tr>
          </thead>
          <tbody>
            {data.map((zone, i) => (
              <tr key={i} onClick={() => setSelected(selected === i ? null : i)} style={{ cursor: "pointer" }}>
                <td style={{ fontWeight: 600 }}>{zone.zone}</td>
                <td style={{ color: "#06b6d4", fontWeight: 600 }}>{zone.supply}</td>
                <td style={{ color: "#8b5cf6", fontWeight: 600 }}>{zone.demand}</td>
                <td>
                  <span className={`badge ${zone.wastage > 15 ? "badge-red" : zone.wastage > 10 ? "badge-yellow" : "badge-green"}`}>
                    {zone.wastage}%
                  </span>
                </td>
                <td style={{ color: zone.ph > 7.5 ? "#ef4444" : "#22c55e" }}>{zone.ph}</td>
                <td><span className={`badge ${qualityBadge(zone.quality)}`}>{zone.quality}</span></td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <div style={{ flex: 1, background: "var(--bg-border)", borderRadius: 4, height: 6, maxWidth: 80 }}>
                      <div style={{
                        width: `${Math.min((zone.supply / zone.demand) * 100, 100)}%`,
                        background: zone.supply >= zone.demand ? "#22c55e" : "#ef4444",
                        height: "100%",
                        borderRadius: 4,
                      }} />
                    </div>
                    <span style={{ fontSize: "0.75rem" }}>{Math.round((zone.supply / zone.demand) * 100)}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
