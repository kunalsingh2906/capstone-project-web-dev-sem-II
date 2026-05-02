import { useState, useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import { getComplaints, saveComplaints } from "../utils/data";
import { useDebounce } from "../hooks/useDebounce";

const CATEGORIES = ["Roads", "Lighting", "Sanitation", "Water", "Traffic", "Parks", "Electricity", "Other"];
const PRIORITIES = ["Low", "Medium", "High", "Critical"];
const STATUSES = ["Pending", "In Progress", "Resolved"];

const STEPS = ["Basic Info", "Location & Details", "Review & Submit"];

export default function ComplaintsPage() {
  const { user } = useSelector(s => s.auth);
  const isAdmin = user?.role === "admin" || user?.role === "officer";

  const [complaints, setComplaints] = useState(getComplaints());
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCat, setFilterCat] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [showForm, setShowForm] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({ title: "", category: "Roads", description: "", location: "", priority: "Medium", citizen: "" });
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const debouncedSearch = useDebounce(search, 300);

  const filtered = useMemo(() => {
    let data = [...complaints];
    if (debouncedSearch) {
      data = data.filter(c =>
        c.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        c.citizen.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        c.category.toLowerCase().includes(debouncedSearch.toLowerCase())
      );
    }
    if (filterStatus !== "all") data = data.filter(c => c.status === filterStatus);
    if (filterCat !== "all") data = data.filter(c => c.category === filterCat);
    data.sort((a, b) => {
      if (sortBy === "date") return new Date(b.date) - new Date(a.date);
      if (sortBy === "upvotes") return b.upvotes - a.upvotes;
      return a.priority.localeCompare(b.priority);
    });
    return data;
  }, [complaints, debouncedSearch, filterStatus, filterCat, sortBy]);

  const updateStatus = useCallback((id, status) => {
    const updated = complaints.map(c => c.id === id ? { ...c, status } : c);
    setComplaints(updated);
    saveComplaints(updated);
  }, [complaints]);

  const upvote = useCallback((id) => {
    const updated = complaints.map(c => c.id === id ? { ...c, upvotes: c.upvotes + 1 } : c);
    setComplaints(updated);
    saveComplaints(updated);
  }, [complaints]);

  const deleteComplaint = useCallback((id) => {
    if (!window.confirm("Delete this complaint?")) return;
    const updated = complaints.filter(c => c.id !== id);
    setComplaints(updated);
    saveComplaints(updated);
  }, [complaints]);

  const validateStep = () => {
    if (currentStep === 0) {
      if (!formData.title.trim()) { setFormError("Please enter a title"); return false; }
      if (!formData.citizen.trim()) { setFormError("Please enter your name"); return false; }
    }
    if (currentStep === 1) {
      if (!formData.location.trim()) { setFormError("Please enter the location"); return false; }
      if (!formData.description.trim()) { setFormError("Please describe the issue"); return false; }
    }
    setFormError("");
    return true;
  };

  const nextStep = () => {
    if (validateStep()) setCurrentStep(s => s + 1);
  };

  const submitComplaint = () => {
    const newComplaint = {
      id: Date.now(),
      ...formData,
      status: "Pending",
      date: new Date().toISOString().split("T")[0],
      upvotes: 0,
    };
    const updated = [newComplaint, ...complaints];
    setComplaints(updated);
    saveComplaints(updated);
    setSuccess("✅ Complaint submitted successfully!");
    setShowForm(false);
    setFormData({ title: "", category: "Roads", description: "", location: "", priority: "Medium", citizen: "" });
    setCurrentStep(0);
    setTimeout(() => setSuccess(""), 3000);
  };

  const statusBadge = (s) => {
    if (s === "Resolved") return "badge-green";
    if (s === "In Progress") return "badge-blue";
    return "badge-yellow";
  };

  const priorityBadge = (p) => {
    if (p === "Critical") return "badge-red";
    if (p === "High") return "badge-yellow";
    if (p === "Medium") return "badge-blue";
    return "badge-green";
  };

  return (
    <div className="page-content fade-in">
      {success && (
        <div style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", borderRadius: 8, padding: "0.875rem 1rem", marginBottom: "1rem", color: "#22c55e", fontWeight: 600 }}>
          {success}
        </div>
      )}

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: "1.25rem" }}>
        {[
          { label: "Total Complaints", value: complaints.length, color: "#3b82f6" },
          { label: "Pending", value: complaints.filter(c => c.status === "Pending").length, color: "#eab308" },
          { label: "In Progress", value: complaints.filter(c => c.status === "In Progress").length, color: "#8b5cf6" },
          { label: "Resolved", value: complaints.filter(c => c.status === "Resolved").length, color: "#22c55e" },
        ].map(s => (
          <div key={s.label} className="card">
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>{s.label}</div>
            <div style={{ fontWeight: 800, fontSize: "1.75rem", color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Controls + New button */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
          <input
            placeholder="🔍  Search complaints..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ minWidth: 200 }}
          />
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="date">Sort: Date</option>
            <option value="upvotes">Sort: Upvotes</option>
            <option value="priority">Sort: Priority</option>
          </select>
          <button className="btn-primary" onClick={() => setShowForm(true)} style={{ marginLeft: "auto" }}>
            + New Complaint
          </button>
        </div>
      </div>

      {/* Multi-step Form Modal */}
      {showForm && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100,
          display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem",
        }}
          onClick={e => { if (e.target === e.currentTarget) { setShowForm(false); setCurrentStep(0); } }}
        >
          <div className="card" style={{ width: "100%", maxWidth: 520, padding: "2rem" }}>
            {/* Steps */}
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
              {STEPS.map((s, i) => (
                <div key={i} style={{ flex: 1 }}>
                  <div style={{
                    height: 4,
                    borderRadius: 2,
                    background: i <= currentStep ? "#3b82f6" : "var(--bg-border)",
                    transition: "background 0.3s",
                    marginBottom: "0.35rem",
                  }} />
                  <div style={{ fontSize: "0.7rem", color: i <= currentStep ? "#3b82f6" : "var(--text-secondary)", fontWeight: 600 }}>
                    {s}
                  </div>
                </div>
              ))}
            </div>

            {formError && <div className="error-box" style={{ marginBottom: "1rem" }}>{formError}</div>}

            {/* Step 0 */}
            {currentStep === 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Your Name *</label>
                  <input placeholder="Full name" value={formData.citizen} onChange={e => setFormData(f => ({ ...f, citizen: e.target.value }))} style={{ width: "100%" }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Issue Title *</label>
                  <input placeholder="Brief title of the issue" value={formData.title} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} style={{ width: "100%" }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Category</label>
                  <select value={formData.category} onChange={e => setFormData(f => ({ ...f, category: e.target.value }))} style={{ width: "100%" }}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* Step 1 */}
            {currentStep === 1 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Location *</label>
                  <input placeholder="e.g. Near Sector 14 Metro Station" value={formData.location} onChange={e => setFormData(f => ({ ...f, location: e.target.value }))} style={{ width: "100%" }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Priority</label>
                  <select value={formData.priority} onChange={e => setFormData(f => ({ ...f, priority: e.target.value }))} style={{ width: "100%" }}>
                    {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Description *</label>
                  <textarea
                    placeholder="Describe the issue in detail..."
                    value={formData.description}
                    onChange={e => setFormData(f => ({ ...f, description: e.target.value }))}
                    rows={4}
                    style={{
                      width: "100%",
                      background: "var(--bg-card)",
                      border: "1px solid var(--bg-border)",
                      color: "var(--text-primary)",
                      padding: "0.5rem 0.875rem",
                      borderRadius: 8,
                      fontSize: "0.875rem",
                      fontFamily: "inherit",
                      outline: "none",
                      resize: "vertical",
                    }}
                  />
                </div>
              </div>
            )}

            {/* Step 2 - Review */}
            {currentStep === 2 && (
              <div>
                <h3 style={{ fontWeight: 700, marginBottom: "1rem", color: "var(--text-primary)" }}>Review your complaint</h3>
                {[
                  { label: "Name", value: formData.citizen },
                  { label: "Title", value: formData.title },
                  { label: "Category", value: formData.category },
                  { label: "Location", value: formData.location },
                  { label: "Priority", value: formData.priority },
                  { label: "Description", value: formData.description },
                ].map(item => (
                  <div key={item.label} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem", fontSize: "0.875rem" }}>
                    <span style={{ color: "var(--text-secondary)", fontWeight: 600, minWidth: 90 }}>{item.label}:</span>
                    <span style={{ color: "var(--text-primary)" }}>{item.value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Buttons */}
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "1.5rem", justifyContent: "flex-end" }}>
              {currentStep > 0 && (
                <button
                  onClick={() => setCurrentStep(s => s - 1)}
                  style={{
                    padding: "0.5rem 1rem",
                    borderRadius: 8,
                    border: "1px solid var(--bg-border)",
                    background: "transparent",
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: "0.875rem",
                  }}
                >
                  ← Back
                </button>
              )}
              <button
                onClick={() => { setShowForm(false); setCurrentStep(0); setFormError(""); }}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: 8,
                  border: "1px solid var(--bg-border)",
                  background: "transparent",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontSize: "0.875rem",
                }}
              >
                Cancel
              </button>
              {currentStep < 2 ? (
                <button className="btn-primary" onClick={nextStep}>Next →</button>
              ) : (
                <button className="btn-primary" onClick={submitComplaint}>✅ Submit Complaint</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Complaints list */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
            No complaints found
          </div>
        ) : filtered.map(c => (
          <div key={c.id} className="card" style={{ animation: "none" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
                  <span className={`badge ${statusBadge(c.status)}`}>{c.status}</span>
                  <span className={`badge ${priorityBadge(c.priority)}`}>{c.priority}</span>
                  <span className="badge badge-blue">{c.category}</span>
                </div>
                <h3 style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-primary)", marginBottom: "0.3rem" }}>
                  {c.title}
                </h3>
                <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                  👤 {c.citizen} · 📅 {c.date}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.5rem" }}>
                {/* Upvote */}
                <button
                  onClick={() => upvote(c.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: "0.3rem",
                    background: "rgba(59,130,246,0.08)",
                    border: "1px solid rgba(59,130,246,0.2)",
                    borderRadius: 6,
                    padding: "0.3rem 0.6rem",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    color: "#3b82f6",
                  }}
                >
                  👍 {c.upvotes}
                </button>

                {/* Admin controls */}
                {isAdmin && (
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <select
                      value={c.status}
                      onChange={e => updateStatus(c.id, e.target.value)}
                      style={{ fontSize: "0.75rem", padding: "0.3rem 0.5rem" }}
                    >
                      {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                    <button
                      onClick={() => deleteComplaint(c.id)}
                      style={{
                        background: "rgba(239,68,68,0.1)",
                        border: "1px solid rgba(239,68,68,0.2)",
                        borderRadius: 6,
                        padding: "0.3rem 0.5rem",
                        cursor: "pointer",
                        color: "#ef4444",
                        fontFamily: "inherit",
                        fontSize: "0.8rem",
                      }}
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
