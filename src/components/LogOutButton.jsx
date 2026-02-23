import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { COLORS, GLOW_EFFECTS } from "../constants/colors.js";

const LogOutButton = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const logoutBtnStyle = {
    fontWeight: 800,
    fontSize: "0.92rem",
    borderRadius: "8px",
    background: COLORS.gradientAccent,
    border: "none",
    color: "#0B1220",
    boxShadow: GLOW_EFFECTS.accentBoxShadow,
    width: "100%",
    padding: "10px 16px",
  };

  return (
    <button
      onClick={handleLogout}
      className="btn"
      style={logoutBtnStyle}
    >
      <i className="bi bi-box-arrow-left" style={{ marginRight: 8 }}></i>
      Logout
    </button>
  );
};

export default LogOutButton;
