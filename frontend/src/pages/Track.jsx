import { useState } from "react";
import API from "../api/axios";

export default function Track() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleTrack(e) {
    e.preventDefault();
    if (!code.trim()) { setError("Enter a complaint ID"); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await API.get(`/complaints/track/${code.trim().toUpperCase()}`);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Complaint not found");
    } finally {
      setLoading(false);
    }
  }

  const steps = ["pending", "in_progress", "resolved"];
  const stepLabels = ["Pending", "In Progress", "Resolved"];
  const current = result ? steps.indexOf(result.status) : -1;

  return (
    <div style={{ maxWidth: "700px", margin: "0 auto", padding: "2rem" }}>
      <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "1.5rem" }}>🔍 Track Your Complaint</h2>

      <div style={{ background: "white", border: "1px solid #e5e5e0", borderRadius: "12px", padding: "1.5rem", marginBottom: "1.5rem" }}>
        <form onSubmit={handleTrack} style={{ display: "flex", gap: "10px" }}>
          <input value={code} onChange={e => setCode(e.target.value)}
            placeholder="Enter Complaint ID (e.g. FIX-001)"
            style={{ flex: 1, padding: "10px 12px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px", outline: "none" }} />
          <button type="submit" disabled={loading} style={{ padding: "10px 24px", background: "#0f2744", color: "#f0c040", border: "none", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>
            {loading ? "Searching..." : "Track"}
          </button>
        </form>
        {error && <p style={{ color: "#ef4444", fontSize: "13px", marginTop: "8px" }}>⚠️ {error}</p>}
      </div>

      {result && (
        <div style={{ background: "white", border: "1px solid #e5e5e0", borderRadius: "12px", padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 600 }}>{result.complaint_code} — {result.subtype}</h3>
          </div>

          <div style={{ display: "flex", alignItems: "center", marginBottom: "2rem" }}>
            {steps.map((step, i) => (
              <div key={step} style={{ display: "flex", alignItems: "center" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: i <= current ? "#16a34a" : "#e5e5e0", color: i <= current ? "white" : "#888", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 600 }}>
                    {i <= current ? "✓" : i + 1}
                  </div>
                  <span style={{ fontSize: "11px", color: i <= current ? "#16a34a" : "#888", marginTop: "4px", whiteSpace: "nowrap" }}>
                    {stepLabels[i]}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div style={{ width: "80px", height: "2px", background: i < current ? "#16a34a" : "#e5e5e0", margin: "0 4px", marginBottom: "18px" }} />
                )}
              </div>
            ))}
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
            <tbody>
              {[
                ["Location", result.location],
                ["Type", result.type],
                ["Subtype", result.subtype],
                ["Priority", result.priority],
                ["Reported by", result.name],
                ["Submitted", new Date(result.created_at).toLocaleString()],
                ["Description", result.description],
              ].map(([label, value]) => (
                <tr key={label}>
                  <td style={{ padding: "8px 12px", color: "#888", width: "120px", borderBottom: "1px solid #f0f0f0", fontSize: "13px" }}>{label}</td>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0" }}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {result.photo_path && (
            <img src={`http://localhost:5000/${result.photo_path}`} alt="complaint"
              style={{ maxWidth: "280px", borderRadius: "8px", marginTop: "1rem" }} />
          )}
        </div>
      )}
    </div>
  );
}