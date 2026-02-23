import React, { useState, useEffect } from "react";
import { Priority } from "../models/Issue";
import { getUserById } from "../services/userService";

const SearchBar = ({
  filterAssignee,
  onFilterAssigneeChange,
  filterPriority,
  onFilterPriorityChange,
  assignees,
}) => {
  const [userNames, setUserNames] = useState({});

  useEffect(() => {
    const fetchUserNames = async () => {
      const names = {};
      for (const assigneeId of assignees) {
        try {
          const user = await getUserById(assigneeId);
          names[assigneeId] = user.name;
        } catch (error) {
          console.error(`Error fetching user ${assigneeId}:`, error);
          names[assigneeId] = assigneeId; // Fallback to ID if fetch fails
        }
      }
      setUserNames(names);
    };

    if (assignees.length > 0) {
      fetchUserNames();
    }
  }, [assignees]);
  // Theme-only changes (match SideBar / Dashboard / Header)
  const theme = {
    surface: "rgba(255, 255, 255, 0.04)",
    border: "rgba(255, 255, 255, 0.10)",
    text: "rgba(255, 255, 255, 0.92)",
    subtext: "rgba(255, 255, 255, 0.65)",
    muted: "rgba(255, 255, 255, 0.45)",
    shadow: "0 10px 26px rgba(0,0,0,0.30)",
    radius: 14,
    radiusSm: 10,
    accent2: "#00A9E0",
  };

  const controlStyle = {
    backgroundColor: "rgba(255,255,255,0.03)",
    color: theme.text,
    borderColor: theme.border,
    borderRadius: theme.radiusSm,
    boxShadow: "none",
  };

  return (
    <div
      className="mb-4 p-3 rounded"
      style={{
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        boxShadow: theme.shadow,
        borderRadius: theme.radius,
        color: theme.text,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: theme.accent2,
            boxShadow: "0 0 0 4px rgba(0, 169, 224, 0.12)",
            display: "inline-block",
          }}
        />
        <h6 style={{ margin: 0, fontWeight: 900, letterSpacing: "0.6px", textTransform: "uppercase" }}>
          Filters
        </h6>
        <small style={{ color: theme.muted, fontWeight: 700 }}>Refine results</small>
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold" style={{ color: theme.subtext }}>
            Filter by Assignee
          </label>
          <select
            className="form-select"
            value={filterAssignee}
            onChange={(e) => onFilterAssigneeChange(e.target.value)}
            style={controlStyle}
          >
            <option value="All">All</option>
            {assignees.map((assignee) => (
              <option key={assignee} value={assignee}>
                {userNames[assignee] || assignee}
              </option>
            ))}
          </select>
          <small style={{ color: theme.muted, fontWeight: 700 }}>Tip: choose an assignee name</small>
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold" style={{ color: theme.subtext }}>
            Filter by Priority
          </label>
          <select
            className="form-select"
            value={filterPriority}
            onChange={(e) => onFilterPriorityChange(e.target.value)}
            style={controlStyle}
          >
            <option value="All">All</option>
            {Object.values(Priority).map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
          <small style={{ color: theme.muted, fontWeight: 700 }}>Tip: combine with search</small>
        </div>
      </div>
    </div>
  );
};

export default SearchBar;
