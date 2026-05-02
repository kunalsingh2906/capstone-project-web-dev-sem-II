import { useState, useEffect, useMemo } from "react";
import { generateTrafficData } from "../utils/data";
import { useDebounce } from "../hooks/useDebounce";

export default function TrafficPage() {
  const [trafficData, setTrafficData] = useState(generateTrafficData());
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("vehicles");
  const [sortDir, setSortDir] = useState("desc");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const debouncedSearch = useDebounce(search, 300);
  const PER_PAGE = 4;

  const refreshData = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 500));
    setTrafficData(generateTrafficData());
    setRefreshing(false);
  };

  // Auto-refresh every 20 seconds
  useEffect(() => {
    const t = setInterval(refreshData, 20000);
    return () => clearInterval(t);
  }, []);

  const filtered = useMemo(() => {
    let data = [...trafficData];
    if (debouncedSearch) {
      data = data.filter(z => z.name.toLowerCase().includes(debouncedSearch.toLowerCase()));
    }
    if (filter !== "all") {
      data = data.filter(z => z.congestion === filter);
    }
    data.sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (typeof a[sortBy] === "string") return mul * a[sortBy].localeCompare(b[sortBy]);
      return mul * (a[sortBy] - b[sortBy]);
    });
    return data;
  }, [trafficData, debouncedSearch, filter, sortBy, sortDir]);

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortBy(col); setSortDir("desc"); }
  };

  const congestionColor = (c) => {
    if (c === "High") return "badge-red";
    if (c === "Medium") return "badge-yellow";
    return "badge-green";
  };

  const summary = {
    high: trafficData.filter(z => z.congestion === "High").length,
    medium: trafficData.filter(z => z.congestion === "Medium").length,
    low: trafficData.filter(z => z.congestion === "Low").length,
    total: trafficData.reduce((s, z) => s + z.vehicles, 0),
  };

  return (
    <div className="page-content fade-in">
      {/* Summary */}
      <div className="grid-4" style={{ marginBottom: "1.25rem" }}>
        {[
          { label: "Total Vehicles", value: summary.total.toLocaleString(), icon: "🚗", color: "#8b5cf6" },
          { label: "High Congestion", value: summary.high + " zones", icon: "🔴", color: "#ef4444" },
          { label: "Medium Congestion", value: summary.medium + " zones", icon: "🟡", color: "#eab308" },
          { label: "Low Congestion", value: summary.low + " zones", icon: "🟢", color: "#22c55e" },
        ].map(s => (
          <div key={s.label} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "0.35rem" }}>{s.label}</div>
                <div style={{ fontWeight: 800, fontSize: "1.4rem", color: s.color }}>{s.value}</div>
              </div>
              <span style={{ fontSize: "1.75rem" }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
          <input
            placeholder="🔍  Search zone..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ minWidth: 200 }}
          />
          <select
            value={filter}
            onChange={e => { setFilter(e.target.value); setPage(1); }}
          >
            <option value="all">All Congestion</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <div style={{ marginLeft: "auto" }}>
            <button
              className="btn-primary"
              onClick={refreshData}
              disabled={refreshing}
              style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}
            >
              {refreshing ? "⏳ Refreshing..." : "🔄 Refresh"}
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                {[
                  { label: "Zone Name", key: "name" },
                  { label: "Type", key: "type" },
                  { label: "Vehicles", key: "vehicles" },
                  { label: "Avg Speed (km/h)", key: "avgSpeed" },
                  { label: "Congestion", key: "congestion" },
                  { label: "Incidents", key: "incidents" },
                ].map(col => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    style={{ cursor: "pointer", userSelect: "none" }}
                  >
                    {col.label} {sortBy === col.key ? (sortDir === "asc" ? "↑" : "↓") : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--text-secondary)", padding: "2rem" }}>
                    No zones found matching your search
                  </td>
                </tr>
              ) : paginated.map(z => (
                <tr key={z.id}>
                  <td style={{ fontWeight: 600 }}>{z.name}</td>
                  <td>
                    <span className={`badge ${z.type === "industrial" ? "badge-red" : z.type === "commercial" ? "badge-yellow" : "badge-blue"}`}>
                      {z.type}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{z.vehicles.toLocaleString()}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <div style={{ flex: 1, background: "var(--bg-border)", borderRadius: 4, height: 6, maxWidth: 60 }}>
                        <div style={{ width: `${Math.min((z.avgSpeed / 60) * 100, 100)}%`, background: z.avgSpeed > 30 ? "#22c55e" : "#ef4444", height: "100%", borderRadius: 4 }} />
                      </div>
                      {z.avgSpeed}
                    </div>
                  </td>
                  <td><span className={`badge ${congestionColor(z.congestion)}`}>{z.congestion}</span></td>
                  <td>
                    {z.incidents > 0 ? (
                      <span className="badge badge-red">⚠️ {z.incidents}</span>
                    ) : (
                      <span className="badge badge-green">✓ None</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem", marginTop: "1rem", alignItems: "center" }}>
            <button
              className="btn-primary"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              style={{ padding: "0.4rem 0.75rem", opacity: page === 1 ? 0.5 : 1 }}
            >
              ← Prev
            </button>
            <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
              Page {page} of {totalPages} — {filtered.length} results
            </span>
            <button
              className="btn-primary"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              style={{ padding: "0.4rem 0.75rem", opacity: page === totalPages ? 0.5 : 1 }}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
