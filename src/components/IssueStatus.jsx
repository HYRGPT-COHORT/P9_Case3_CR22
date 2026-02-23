import React from "react";
 
export default function IssueStatus({ title, count = 0, color = "#75787B" }) {
  const theme = {
    surface: "rgba(255, 255, 255, 0.04)",
    border: "rgba(255, 255, 255, 0.10)",
    text: "rgba(255, 255, 255, 0.92)",
    subtext: "rgba(255, 255, 255, 0.65)",
    shadowSoft: "0 10px 26px rgba(0,0,0,0.30)",
    radius: 14,
  };

  return (
    <div style={{
      background: theme.surface,
      border: `1px solid ${theme.border}`,
      borderRadius: theme.radius,
      boxShadow: theme.shadowSoft,
    }}>
      <div style={{ height: 4, backgroundColor: color, borderTopLeftRadius: theme.radius, borderTopRightRadius: theme.radius }} />
      <div className="d-flex align-items-center justify-content-between px-3 py-2">
        <div style={{ fontWeight: 900, fontSize: 14, color: theme.text, letterSpacing: "0.6px", textTransform: "uppercase" }}>
          {title}
        </div>
        <div
          className="rounded-pill px-2 py-1"
          style={{
            backgroundColor: color,
            color: "#fff",
            fontWeight: 800,
            fontSize: 12,
            minWidth: 28,
            textAlign: "center",
          }}
        >
          {count}
        </div>
      </div>
    </div>
  );
}
 