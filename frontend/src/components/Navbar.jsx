import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "12px 20px",
        borderBottom: "1px solid #eee",
        background: "#fafafa",
      }}
    >
      <Link to="/" style={{ fontWeight: 700, fontSize: 18 }}>
        House Hunt
      </Link>

      <Link to="/houses">Houses</Link>

      {/* Show My Requests ONLY for native users */}
      {user?.role === "native" && <Link to="/user">My Requests</Link>}

      {/* Owner links */}
      {user?.role === "owner" && (
        <>
          <Link to="/owner">Owner Dashboard</Link>
          <Link to="/owner/add-house">Add House</Link>
        </>
      )}

      {/* Admin link */}
      {user?.role === "admin" && <Link to="/admin">Admin Dashboard</Link>}

      <div style={{ marginLeft: "auto", display: "flex", gap: 12, alignItems: "center" }}>
        {!user ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        ) : (
          <>
            <span style={{ fontWeight: 500 }}>Hi, {user.name}</span>
            <button
              onClick={logout}
              style={{
                padding: "6px 12px",
                border: "1px solid #ddd",
                borderRadius: 6,
                cursor: "pointer",
                background: "white",
              }}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
