import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.includes("@")) e.email = "Valid institutional email required";
    if (form.password.length < 4) e.password = "Must be at least 4 characters";
    return e;
  }

  async function handleRegister(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    try {
      await API.post("/auth/register", form);
      setSuccess("Account Registered successfully! Loading entry desk...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || "Registration dynamic rejection" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: "100vh", background: "radial-gradient(circle at top left, #1e3a8a, #0f2744)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem",
      fontFamily: "system-ui, sans-serif"
    }}>
      <div style={{
        background: "#fff", borderRadius: "20px", padding: "40px",
        width: "100%", maxWidth: "400px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)"
      }}>
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "44px", background: "#f8fafc", width: "70px", height: "70px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.04)" }}>📝</div>
          <h2 style={{ fontSize: "24px", fontWeight: 800, color: "#0f2744", margin: "0 0 6px 0", letterSpacing: "-0.5px" }}>Create Account</h2>
          <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>Join the Student & Faculty Report Network</p>
        </div>

        {success && (
          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px", padding: "12px 16px", color: "#166534", fontSize: "14px", marginBottom: "20px" }}>
            🎉 {success}
          </div>
        )}
        {errors.submit && (
          <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "10px", padding: "12px 16px", color: "#991b1b", fontSize: "14px", marginBottom: "20px" }}>
            ❌ {errors.submit}
          </div>
        )}

        <form onSubmit={handleRegister} noValidate>
          {[
            { label: "Full Name", key: "name", type: "text", placeholder: "Arjun Sharma" },
            { label: "Institutional Email", key: "email", type: "email", placeholder: "you@christlavasa.edu" },
            { label: "Account Password", key: "password", type: "password", placeholder: "••••••••" },
          ].map(({ label, key, type, placeholder }) => (
            <div key={key} style={{ marginBottom: "18px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#475569", display: "block", marginBottom: "6px" }}>
                {label}
              </label>
              <input
                type={type} placeholder={placeholder}
                value={form[key]}
                onChange={e => {
                  setForm(p => ({ ...p, [key]: e.target.value }));
                  if(errors[key]) setErrors(p=>({...p, [key]:""}));
                }}
                style={{ width: "100%", padding: "11px 14px", border: `1px solid ${errors[key] ? "#ef4444" : "#cbd5e1"}`, borderRadius: "10px", fontSize: "14px", outline: "none", boxSizing: "border-box", transition: "all 0.2s" }}
              />
              {errors[key] && <span style={{ fontSize: "12px", color: "#ef4444", display: "block", marginTop: "5px", fontWeight: 500 }}>{errors[key]}</span>}
            </div>
          ))}

          <button type="submit" disabled={loading} style={{ width: "100%", padding: "13px", background: "#0f2744", color: "#f0c040", border: "none", borderRadius: "10px", fontSize: "15px", fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 12px rgba(15,39,68,0.15)", marginTop: "8px" }}>
            {loading ? "Constructing Account Profile..." : "Complete Registration"}
          </button>
        </form>

        <p style={{ textAlign: "center", fontSize: "14px", color: "#64748b", marginTop: "24px", margin: "24px 0 0 0" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#1d4ed8", fontWeight: 600, textDecoration: "none" }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}