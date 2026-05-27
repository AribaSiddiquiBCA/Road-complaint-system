import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loginErr, setLoginErr] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function validate() {
    const e = {};
    if (!email.includes("@")) e.email = "Enter a valid institutional email";
    if (password.length < 4) e.password = "Password must be at least 4 characters";
    return e;
  }

  async function handleLogin(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    setLoginErr("");
    try {
      const res = await API.post("/auth/login", { email, password });
      login(res.data.user, res.data.token);
      navigate("/dashboard");
    } catch (err) {
      setLoginErr(err.response?.data?.message || "Connection error. Make sure backend is running on port 5000");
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
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "44px", background: "#f8fafc", width: "70px", height: "70px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.04)" }}>🚧</div>
          <h2 style={{ margin: "0 0 6px 0", fontSize: "24px", fontWeight: 800, color: "#0f2744", letterSpacing: "-0.5px" }}>
            Campus Desk Login
          </h2>
          <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>Lavasa Campus · Christ University</p>
        </div>

        {loginErr && (
          <div style={{
            background: "#fef2f2", border: "1px solid #fca5a5",
            borderRadius: "10px", padding: "12px 16px",
            color: "#991b1b", fontSize: "13px", marginBottom: "20px", lineHeight: 1.4
          }}>
            ⚠️ {loginErr}
          </div>
        )}

        <form onSubmit={handleLogin} noValidate>
          <div style={{ marginBottom: "20px" }}>
            <label style={labelStyle}>Email Address</label>
            <input style={{...inputStyle, borderColor: errors.email ? "#ef4444" : "#cbd5e1"}} type="email" placeholder="you@christlavasa.edu"
              value={email} onChange={e => { setEmail(e.target.value); if(errors.email) setErrors(p=>({...p, email:""})); }} />
            {errors.email && <span style={errStyle}>{errors.email}</span>}
          </div>

          <div style={{ marginBottom: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
              <label style={{...labelStyle, marginBottom: 0}}>Password</label>
            </div>
            <input style={{...inputStyle, borderColor: errors.password ? "#ef4444" : "#cbd5e1"}} type="password" placeholder="••••••••"
              value={password} onChange={e => { setPassword(e.target.value); if(errors.password) setErrors(p=>({...p, password:""})); }} />
            {errors.password && <span style={errStyle}>{errors.password}</span>}
          </div>

          <button type="submit" disabled={loading} style={{...btnStyle, opacity: loading ? 0.8 : 1}}>
            {loading ? "Authenticating Account..." : "Sign In to Portal"}
          </button>
        </form>

        <p style={{ textAlign: "center", fontSize: "14px", color: "#64748b", marginTop: "24px", margin: "24px 0 0 0" }}>
          New User?{" "}
          <Link to="/register" style={{ color: "#1d4ed8", fontWeight: 600, textDecoration: "none" }}>Register here</Link>
        </p>
        
        <div style={{ textAlign: "center", fontSize: "12px", color: "#94a3b8", marginTop: "20px", background: "#f8fafc", padding: "10px", borderRadius: "8px", border: "1px dashed #e2e8f0" }}>
          Demo Access: <b style={{color: "#475569"}}>admin@test.com</b> / <b style={{color: "#475569"}}>admin123</b>
        </div>
      </div>
    </div>
  );
}

const labelStyle = { fontSize: "13px", fontWeight: 600, color: "#475569", display: "block", marginBottom: "6px" };
const inputStyle = { width: "100%", padding: "11px 14px", border: "1px solid", borderRadius: "10px", fontSize: "14px", outline: "none", boxSizing: "border-box", transition: "all 0.2s" };
const errStyle = { fontSize: "12px", color: "#ef4444", display: "block", marginTop: "5px", fontWeight: 500 };
const btnStyle = { width: "100%", padding: "13px", background: "#0f2744", color: "#f0c040", border: "none", borderRadius: "10px", fontSize: "15px", fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 12px rgba(15,39,68,0.15)", transition: "all 0.2s" };