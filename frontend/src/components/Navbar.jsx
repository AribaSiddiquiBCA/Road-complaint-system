import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const active = (path) =>
    location.pathname === path ? "nav-link active" : "nav-link";

  return (
    <nav style={{
      background: "#0f2744", padding: "0 2rem",
      display: "flex", alignItems: "center",
      justifyContent: "space-between", height: "56px",
      position: "sticky", top: 0, zIndex: 100
    }}>
      <div style={{ color: "#f0c040", fontSize: "18px", fontWeight: 600 }}>
        🚧 FixIt Lavasa
      </div>

      <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
        {user ? (
          <>
            <Link to="/dashboard" className={active("/dashboard")} style={linkStyle(location.pathname === "/dashboard")}>
              📊 Dashboard
            </Link>
            <Link to="/report" className={active("/report")} style={linkStyle(location.pathname === "/report")}>
              ➕ Report
            </Link>
            <Link to="/track" className={active("/track")} style={linkStyle(location.pathname === "/track")}>
              🔍 Track
            </Link>
            {user.role === "admin" && (
              <Link to="/admin" style={linkStyle(location.pathname === "/admin")}>
                ⚙️ Admin
              </Link>
            )}
            <span style={{ color: "#a0b0cc", fontSize: "13px", marginLeft: "8px" }}>
              👤 {user.name}
            </span>
            <button onClick={handleLogout} style={{
              marginLeft: "12px", background: "transparent",
              border: "1px solid #a0b0cc", color: "#a0b0cc",
              padding: "5px 12px", borderRadius: "6px",
              cursor: "pointer", fontSize: "13px"
            }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={linkStyle(location.pathname === "/login")}>Login</Link>
            <Link to="/register" style={linkStyle(location.pathname === "/register")}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function linkStyle(isActive) {
  return {
    textDecoration: "none",
    color: isActive ? "#f0c040" : "#a0b0cc",
    padding: "8px 14px",
    borderRadius: "6px",
    fontSize: "14px",
    background: isActive ? "rgba(240,192,64,0.15)" : "transparent",
  };
}