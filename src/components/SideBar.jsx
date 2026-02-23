import React, { useEffect, useState } from "react";
import { getProjectsByOwner } from "../services/projectService";
import { getIssuesByAssignee, getIssuesByOwner } from "../services/issueService";
import LogOutButton from "./LogOutButton";
import "./SideBar.css";

const SideBar = ({ user, variant }) => {
  const [projectCount, setProjectCount] = useState(0);
  const [issueCount, setIssueCount] = useState(0);

  const isAssignee = variant === "assignee" || user?.role === "Assignee";

  useEffect(() => {
    const userId = user?.userId;
    if (!userId) {
      return;
    }

    let isMounted = true;

    if (isAssignee) {
      getIssuesByAssignee(userId)
        .then((issues) => {
          if (!isMounted) return;
          setProjectCount(0);
          setIssueCount(Array.isArray(issues) ? issues.length : 0);
        })
        .catch(() => {
          if (!isMounted) return;
          setProjectCount(0);
          setIssueCount(0);
        });
    } else {
      Promise.all([getProjectsByOwner(userId), getIssuesByOwner(userId)])
        .then(([projects, issues]) => {
          if (!isMounted) return;
          setProjectCount(Array.isArray(projects) ? projects.length : 0);
          setIssueCount(Array.isArray(issues) ? issues.length : 0);
        })
        .catch(() => {
          if (!isMounted) return;
          setProjectCount(0);
          setIssueCount(0);
        });
    }

    return () => {
      isMounted = false;
    };
  }, [user, isAssignee]);

  return (
    <div className="sidebar-container">
      {/* Profile Section */}
      <div className="sidebar-profile-wrap">
        <div className="sidebar-profile-top">
          <div 
            className="sidebar-avatar" 
            style={{ backgroundImage: `url(${user?.profile_url})` }}
          />
          <h6 className="sidebar-name">{user?.name}</h6>
          <small className="sidebar-email">{user?.email}</small>

          <div className="sidebar-stats-row">
            {!isAssignee && (
              <div className="sidebar-stat-box">
                <div className="sidebar-stat-value">{projectCount}</div>
                <small className="sidebar-stat-label">Projects</small>
              </div>
            )}

            <div className="sidebar-stat-box">
              <div className="sidebar-stat-value">{issueCount}</div>
              <small className="sidebar-stat-label">{isAssignee ? "Issues Assigned" : "Issues"}</small>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        {!isAssignee && (
          <nav className="sidebar-nav">
            <a href="/project-dashboard" className="sidebar-nav-link">
              <i className="bi bi-speedometer2 sidebar-nav-icon"></i>
              <span>Project Dashboard</span>
            </a>

            <a href="/create-project" className="sidebar-nav-link">
              <i className="bi bi-plus-circle sidebar-nav-icon"></i>
              <span>Create Project</span>
            </a>

            <a href="/create-issue" className="sidebar-nav-link">
              <i className="bi bi-plus-circle sidebar-nav-icon"></i>
              <span>Create Issue</span>
            </a>
          </nav>
        )}

        <LogOutButton />
      </div>
    </div>
  );
};

export default SideBar;
