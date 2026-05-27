import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function AdminPanel() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user?.role !== "admin") { navigate("/dashboard"); return; }
        fetchComplaints();
    }, []);

    async function fetchComplaints() {
        setLoading(true);
        try {
            const res = await API.get("/complaints");
            setComplaints(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    async function updateStatus(code, status) {
        try {
            await API.put(`/complaints/${code}/status`, { status });
            fetchComplaints();
        } catch (err) {
            alert("Error: " + (err.response?.data?.message || "Failed"));
        }
    }

    async function deleteComplaint(code) {
        if (!window.confirm(`Delete complaint ${code}?`)) return;
        try {
            await API.delete(`/complaints/${code}`);
            fetchComplaints();
        } catch (err) {
            alert("Delete failed");
        }
    }

    const statusColor = { pending: "#fef3c7", in_progress: "#e0f2fe", resolved: "#dcfce7" };
    const statusText = { pending: "#d97706", in_progress: "#0284c7", resolved: "#16a34a" };

    return (
        <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "2.5rem 1.5rem", fontFamily: "system-ui, sans-serif" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", borderBottom: "1px solid #f1f5f9", paddingBottom: "1rem" }}>
                <div>
                    <h2 style={{ fontSize: "24px", fontWeight: 700, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ background: "#f1f5f9", padding: "8px", borderRadius: "10px", fontSize: "20px" }}>⚙️</span> Admin Panel
                    </h2>
                    <p style={{ margin: "4px 0 0 0", fontSize: "14px", color: "#64748b" }}>Manage and update submitted issues</p>
                </div>
                <span style={{ fontSize: "14px", fontWeight: 500, color: "#0f2744", background: "#e0f2fe", padding: "6px 14px", borderRadius: "20px" }}>
                    {complaints.length} Actionables
                </span>
            </div>

            {loading && (
                <div style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>
                    <div style={{ width: "30px", height: "30px", border: "3px solid #e2e8f0", borderTopColor: "#0f2744", borderRadius: "50%", margin: "0 auto 12px", animation: "spin 1s linear infinite" }} />
                    Loading Panel Records...
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {!loading && complaints.map(c => (
                    <div key={c.id} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "1.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.02)", transition: "all 0.2s" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1.5rem", flexWrap: "wrap" }}>
                            <div style={{ flex: 1, minWidth: "280px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "8px" }}>
                                    <span style={{ fontSize: "13px", fontWeight: 700, color: "#0f2744", background: "#f1f5f9", padding: "2px 8px", borderRadius: "4px" }}>
                                        {c.complaint_code}
                                    </span>
                                    <div style={{ fontWeight: 600, fontSize: "16px", color: "#1e293b" }}>
                                        {c.subtype} · <span style={{ color: "#64748b", fontWeight: 400 }}>{c.location}</span>
                                    </div>
                                </div>

                                <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "12px", display: "flex", gap: "8px", alignItems: "center" }}>
                                    <span style={{ fontWeight: 600, color: c.priority === "High" ? "#ef4444" : "#64748b" }}>{c.priority} Priority</span>
                                    <span>•</span>
                                    <span>By {c.name}</span>
                                    <span>•</span>
                                    <span>{new Date(c.created_at).toLocaleDateString()}</span>
                                </div>

                                <p style={{ fontSize: "14px", color: "#334155", margin: "0 0 14px 0", lineHeight: 1.6, background: "#f8fafc", padding: "12px", borderRadius: "8px", borderLeft: "3px solid #cbd5e1" }}>
                                    {c.description}
                                </p>

                                <span style={{ display: "inline-block", padding: "4px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: 600, background: statusColor[c.status], color: statusText[c.status], textTransform: "uppercase", letterSpacing: "0.5px" }}>
                                    {c.status.replace("_", " ")}
                                </span>
                            </div>

                            <div style={{ display: "flex", flexDirection: "row", gap: "8px", flexShrink: 0, alignSelf: "center", flexWrap: "wrap" }}>
                                {c.status === "pending" && (
                                    <button onClick={() => updateStatus(c.complaint_code, "in_progress")}
                                        style={actionBtn("#0284c7", "white")}>▶ Start Work</button>
                                )}
                                {c.status !== "resolved" && (
                                    <button onClick={() => updateStatus(c.complaint_code, "resolved")}
                                        style={actionBtn("#16a34a", "white")}>✔ Resolve</button>
                                )}
                                {c.status === "resolved" && (
                                    <button onClick={() => updateStatus(c.complaint_code, "pending")}
                                        style={actionBtn("#d97706", "white")}>↩ Reopen</button>
                                )}
                                {c.status === "resolved" ? (
                                    <button
                                        onClick={() => deleteComplaint(c.complaint_code)}
                                        style={actionBtn("#dc2626", "white")}
                                    >
                                        🗑 Delete
                                    </button>
                                ) : (
                                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                                        Delete locked until resolved
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function actionBtn(bg, color) {
    return {
        padding: "8px 14px",
        background: bg,
        color,
        border: "none",
        borderRadius: "8px",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
        whiteSpace: "nowrap",
        boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
        transition: "opacity 0.2s"
    };
}