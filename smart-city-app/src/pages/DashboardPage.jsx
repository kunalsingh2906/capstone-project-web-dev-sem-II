import { useState, useEffect, useCallback } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import {
  generateAQI, getAQIStatus, generateEnergyData,
  fetchWeatherData, weatherCodeToDesc, generateTrafficData,
} from "../utils/data";

const StatCard = ({ icon, title, value, sub, color = "#3b82f6" }) => (
  <div className="card fade-in">
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <div style={{ color: "var(--text-secondary)", fontSize: "0.8rem", fontWeight: 500, marginBottom: "0.5rem" }}>{title}</div>
        <div className="stat-number" style={{ backgroundImage: `linear-gradient(135deg, ${color}, ${color}bb)` }}>{value}</div>
        {sub && <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>{sub}</div>}
      </div>
      <div style={{ fontSize: "1.75rem", opacity: 0.85 }}>{icon}</div>
    </div>
  </div>
);

export default function DashboardPage() {
  const [aqi, setAqi] = useState(generateAQI());
  const [weather, setWeather] = useState(null);
  const [energy, setEnergy] = useState(generateEnergyData());
  const [traffic, setTraffic] = useState(generateTrafficData());
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const refresh = useCallback(async () => {
    setAqi(generateAQI());
    setEnergy(generateEnergyData());
    setTraffic(generateTrafficData());
    setLastRefresh(new Date());
  }, []);

  // Auto refresh every 30 seconds
  useEffect(() => {
    const t = setInterval(refresh, 30000);
    return () => clearInterval(t);
  }, [refresh]);

  // Fetch real weather once
  useEffect(() => {
    fetchWeatherData().then(setWeather);
  }, []);

  const aqiStatus = getAQIStatus(aqi.aqi);
  const totalVehicles = traffic.reduce((s, z) => s + z.vehicles, 0);
  const avgSpeed = Math.round(traffic.reduce((s, z) => s + z.avgSpeed, 0) / traffic.length);

  return (
    <div className="page-content fade-in">
      {/* Refresh button */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
        <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
          Last updated: {lastRefresh.toLocaleTimeString("en-IN")}
        </div>
        <button className="btn-primary" onClick={refresh} style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
          🔄 Refresh Data
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid-4" style={{ marginBottom: "1.25rem" }}>
        <StatCard
          icon="🌫️"
          title="Air Quality Index"
          value={aqi.aqi}
          sub={<span className={`badge ${aqiStatus.badge}`}>{aqiStatus.label}</span>}
          color={aqiStatus.color}
        />
        <StatCard
          icon="🚗"
          title="Active Vehicles"
          value={totalVehicles.toLocaleString()}
          sub={`Avg speed: ${avgSpeed} km/h`}
          color="#8b5cf6"
        />
        <StatCard
          icon="🌡️"
          title="Temperature"
          value={weather ? `${weather.temp}°C` : "..."}
          sub={weather ? weatherCodeToDesc(weather.code) : "Fetching..."}
          color="#f59e0b"
        />
        <StatCard
          icon="💧"
          title="Water Coverage"
          value="83%"
          sub="5 zones active"
          color="#06b6d4"
        />
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
        {/* Energy Chart */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem", color: "var(--text-primary)" }}>
            ⚡ Energy Consumption Today
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={energy}>
              <defs>
                <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="solarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="hour" tick={{ fontSize: 11, fill: "var(--text-secondary)" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--bg-border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Area type="monotone" dataKey="consumption" stroke="#3b82f6" fill="url(#energyGrad)" strokeWidth={2} name="Total (MW)" />
              <Area type="monotone" dataKey="solar" stroke="#f59e0b" fill="url(#solarGrad)" strokeWidth={2} name="Solar (MW)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Traffic by zone */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem", color: "var(--text-primary)" }}>
            🚦 Traffic by Zone
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={traffic.slice(0, 6)}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 9, fill: "var(--text-secondary)" }}
                axisLine={false}
                tickLine={false}
                interval={0}
                angle={-20}
                textAnchor="end"
                height={45}
              />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--bg-border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="vehicles" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Vehicles" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AQI Breakdown + Quick stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        {/* AQI details */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem", color: "var(--text-primary)" }}>
            🌫️ Pollutant Breakdown
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            {[
              { label: "PM2.5", value: `${aqi.pm25} µg/m³`, safe: parseFloat(aqi.pm25) < 35 },
              { label: "PM10", value: `${aqi.pm10} µg/m³`, safe: parseFloat(aqi.pm10) < 50 },
              { label: "NO₂", value: `${aqi.no2} µg/m³`, safe: parseFloat(aqi.no2) < 40 },
              { label: "O₃", value: `${aqi.o3} µg/m³`, safe: parseFloat(aqi.o3) < 60 },
              { label: "CO", value: `${aqi.co} mg/m³`, safe: parseFloat(aqi.co) < 1.5 },
              { label: "Updated", value: aqi.updatedAt, safe: true },
            ].map(item => (
              <div key={item.label} style={{
                background: "rgba(59,130,246,0.05)",
                borderRadius: 8,
                padding: "0.625rem",
                border: "1px solid var(--bg-border)",
              }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginBottom: "0.2rem" }}>{item.label}</div>
                <div style={{ fontWeight: 700, fontSize: "0.875rem", color: item.safe ? "#22c55e" : "#ef4444" }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weather details */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem", color: "var(--text-primary)" }}>
            🌤️ Delhi Weather Right Now
          </h3>
          {weather ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div style={{ fontSize: "2.5rem", fontWeight: 800, color: "#f59e0b" }}>
                {weather.temp}°C
              </div>
              <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                {weatherCodeToDesc(weather.code)}
              </div>
              {[
                { label: "Humidity", value: `${weather.humidity}%`, icon: "💧" },
                { label: "Wind Speed", value: `${weather.wind} km/h`, icon: "💨" },
                { label: "Location", value: "New Delhi, India", icon: "📍" },
              ].map(item => (
                <div key={item.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                    {item.icon} {item.label}
                  </span>
                  <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-primary)" }}>
                    {item.value}
                  </span>
                </div>
              ))}
              <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
                Source: Open-Meteo API (real-time)
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 120 }}>
              <div className="loading-spinner" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
