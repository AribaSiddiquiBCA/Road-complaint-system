import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({});
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { fetchData(); }, [filter]);

  async function fetchData() {
    setLoading(true);
    try {
      const [cRes, sRes] = await Promise.all([
        API.get("/complaints"),
        API.get("/complaints/stats"),
      ]);
      setComplaints(cRes.data);
      setStats(sRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filtered = complaints.filter(c => {
    if (filter === "all") return true;
    if (filter === "road") return c.type === "Road Damage";
    if (filter === "streetlight") return c.type === "Streetlight";
    return c.status === filter;
  });

  const statusLabel = { pending: "🟡 Pending", in_progress: "🔵 In Progress", resolved: "🟢 Resolved" };
  const statusColor = { pending: "#fef3c7", in_progress: "#e0f2fe", resolved: "#dcfce7" };
  const statusText = { pending: "#b45309", in_progress: "#0369a1", resolved: "#15803d" };

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "2.5rem 1.5rem", fontFamily: "system-ui, sans-serif", color: "#1e293b" }}>
      
      {/* Banner / Header Component */}
      <div style={{ background: "linear-gradient(135deg, #0f2744 0%, #1e3a8a 100%)", color: "white", padding: "2.5rem", borderRadius: "16px", marginBottom: "2rem", boxShadow: "0 10px 25px -5px rgba(15, 39, 68, 0.15)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "26px", fontWeight: 700, margin: "0 0 6px 0", letterSpacing: "-0.5px" }}>👋 Welcome, {user?.name || "User"}</h1>
          <p style={{ color: "#93c5fd", fontSize: "15px", margin: 0 }}>Road & Streetlight Complaint Portal · Lavasa Campus</p>
        </div>
        <button onClick={() => navigate("/report")} style={{ padding: "12px 24px", background: "#f0c040", color: "#0f2744", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: 700, fontSize: "14px", boxShadow: "0 4px 12px rgba(240,192,64,0.3)" }}>
          ➕ Report New Issue
        </button>
      </div>

      {/* Grid Stats Component */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "2.5rem" }}>
        {[
          { label: "Total Submissions", value: stats.total || 0, color: "#0f2744", bg: "#f8fafc" },
          { label: "Pending Review", value: stats.pending || 0, color: "#d97706", bg: "#fffbeb" },
          { label: "In Active Progress", value: stats.in_progress || 0, color: "#2563eb", bg: "#eff6ff" },
          { label: "Resolved Work", value: stats.resolved || 0, color: "#16a34a", bg: "#f0fdf4" },
        ].map(s => (
          <div key={s.label} style={{ background: s.bg, border: "1px solid #e2e8f0", borderRadius: "14px", padding: "1.5rem", boxShadow: "0 2px 4px rgba(0,0,0,0.01)" }}>
            <div style={{ fontSize: "12px", color: "#64748b", textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.5px", marginBottom: "8px" }}>{s.label}</div>
            <div style={{ fontSize: "32px", fontWeight: 800, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filter Badges Control */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "1.5rem", flexWrap: "wrap", borderBottom: "1px solid #e2e8f0", paddingBottom: "1.25rem" }}>
        {[
          { key: "all", label: "All Items" },
          { key: "road", label: "🛣️ Road Issues" },
          { key: "streetlight", label: "💡 Streetlights" },
          { key: "pending", label: "Pending" },
          { key: "in_progress", label: "In Progress" },
          { key: "resolved", label: "Resolved" },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} style={{
            padding: "8px 18px", border: "1px solid", 
            borderColor: filter === f.key ? "#0f2744" : "#cbd5e1",
            borderRadius: "20px",
            background: filter === f.key ? "#0f2744" : "white",
            color: filter === f.key ? "#f0c040" : "#475569",
            cursor: "pointer", fontSize: "13px", fontWeight: 600,
            transition: "all 0.15s ease"
          }}>
            {f.label}
          </button>
        ))}
      </div>

      {loading && <p style={{ textAlign: "center", color: "#64748b", padding: "3rem" }}>Fetching your dashboard events...</p>}

      {/* Complaint Stream Grid List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {!loading && filtered.map(c => (
          <div key={c.id} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "1.25rem 1.5rem", display: "flex", gap: "1.25rem", alignItems: "flex-start", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "10px", background: c.type === "Road Damage" ? "#fef3c7" : "#e0f2fe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", flexShrink: 0 }}>
              {c.type === "Road Damage" ? "🛣️" : "💡"}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: "16px", color: "#0f172a", marginBottom: "4px" }}>{c.subtype} · <span style={{ fontWeight: 400, color: "#64748b" }}>{c.location}</span></div>
              
              <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "10px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
                <span style={{ color: "#ef4444", fontWeight: 600 }}>{c.priority} Priority</span> • 
                <span style={{ fontFamily: "monospace" }}>{c.complaint_code}</span> • 
                <span>{new Date(c.created_at).toLocaleDateString()}</span> • 
                <span>Filed by {c.name}</span>
              </div>
              
              <p style={{ fontSize: "14px", color: "#475569", margin: "0 0 12px 0", lineHeight: 1.5 }}>{c.description}</p>
              
              {c.photo_path && (
                <div style={{ margin: "0 0 12px 0" }}>
                  <img src={`http://localhost:5000/${c.photo_path}`} alt="Attachment Evidence"
                    style={{ width: "120px", height: "80px", objectFit: "cover", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                </div>
              )}
              
              <span style={{ display: "inline-block", padding: "4px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: 600, background: statusColor[c.status], color: statusText[c.status] }}>
                {statusLabel[c.status]}
              </span>
            </div>
          </div>
        ))}

        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "4rem 2rem", background: "#f8fafc", borderRadius: "16px", border: "2px dashed #e2e8f0" }}>
            <div style={{ fontSize: "48px", marginBottom: "14px" }}>📭</div>
            <h3 style={{ margin: "0 0 6px 0", color: "#334155" }}>Clean Slate! No Entries</h3>
            <p style={{ color: "#64748b", margin: "0 0 16px 0", fontSize: "14px" }}>There are currently no filtered parameters found matching this status request.</p>
            <button onClick={() => navigate("/report")} style={{ padding: "10px 20px", background: "#0f2744", color: "#f0c040", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}>
              ➕ File New Ticket
            </button>
          </div>
        )}
      </div>
    </div>
  );
}