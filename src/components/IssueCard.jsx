import React, { useEffect, useState } from "react";
import { getUserById } from "../services/userService";
import { formatDate, getPriorityColor } from "../utils/formatters";
import "./IssueCard.css";

const IssueCard = ({ issue, onClick }) => {
  const assigneeId = issue?.assignee;

  const [assignee, setAssignee] = useState({
    id: null,
    name: "",
    profileUrl: "",
  });

  useEffect(() => {
    if (!assigneeId) return;

    let cancelled = false;

    getUserById(assigneeId)
      .then((user) => {
        if (cancelled) return;
        setAssignee({
          id: assigneeId,
          name: user?.name ?? "",
          profileUrl: user?.profile_url ?? "",
        });
      })
      .catch(() => {
        if (cancelled) return;
        setAssignee({ id: assigneeId, name: "", profileUrl: "" });
      });

    return () => {
      cancelled = true;
    };
  }, [assigneeId]);

  const nameToShow =
    !assigneeId ? "Unassigned" : assignee.id === assigneeId && assignee.name ? assignee.name : "Loading...";
  const profileToShow = assignee.id === assigneeId ? assignee.profileUrl : "";

  return (
    <div className={`card h-100 issue-card ${onClick ? "clickable" : ""}`} onClick={onClick}>
      <div className="card-body issue-card-body">
        <div className="issue-card-header">
          <h6 className="issue-card-id">ID #{issue.id}</h6>
          <small className="issue-card-date">{formatDate(issue.createdOn)}</small>
        </div>

        <p className="card-text issue-card-summary" title={issue.summary}>
          {issue.summary}
        </p>

        <p className="card-text issue-card-description" title={issue.description}>
          {issue.description}
        </p>

        <div className="issue-card-badges">
          <span className={`badge bg-${getPriorityColor(issue.priority)} issue-card-priority-badge`}>
            {issue.priority}
          </span>
         
        </div>

        <div className="issue-card-footer">
          <div className="issue-card-assignee-section">
            <div
              className="issue-card-assignee-avatar"
              style={{ backgroundImage: profileToShow ? `url(${profileToShow})` : "none" }}
            />
            <div className="issue-card-assignee-info">
              <small className="issue-card-assignee-name">{nameToShow}</small>
              <small className="issue-card-assignee-label">Assignee</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueCard;
