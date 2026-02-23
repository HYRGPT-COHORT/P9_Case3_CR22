import React from "react";
import "./Header.css";
import { COLORS, GLOW_EFFECTS } from "../constants/colors.js";

const Header = ({ searchTerm, onSearchChange, showSearch = true }) => {
  return (
    <nav className="navbar navbar-expand-lg header-navbar">
      <div className="container-fluid header-container">
        {showSearch && (
          <div className="header-search-group">
            <div className="header-search-wrapper">
              <i className="bi bi-search header-search-icon" />
              <input
                type="text"
                className="form-control form-control-sm header-search-input"
                placeholder="Search issue by summary or description"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>

            <button
              className="btn btn-sm header-search-btn"
              aria-label="Search"
              type="button"
            >
              Search
            </button>
          </div>
        )}

        <span className="navbar-brand ms-auto header-brand">
          <span className="header-brand-icon" style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: COLORS.info,
            boxShadow: GLOW_EFFECTS.accentGlow,
            display: "inline-block",
          }} />
          Issue Tracking System
        </span>
      </div>
    </nav>
  );
};

export default Header;


