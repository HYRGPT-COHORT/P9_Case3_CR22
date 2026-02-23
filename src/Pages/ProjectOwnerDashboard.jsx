import React, { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getIssuesByOwner } from "../services/issueService";
import { getProjectsByOwner } from "../services/projectService";
import { Status, STATUS_COLOR_MAP } from "../constants/issue.js";
import { formatDate } from "../utils/formatters";
import Header from "../components/Header";
import IssueCard from "../components/IssueCard";
import IssueStatus from "../components/IssueStatus";
import SearchBar from "../components/SearchBar";
import SideBar from "../components/SideBar";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const ProjectOwnerDashboard = () => {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();

  // null = not loaded yet (lets us derive loading without setLoading(true))
  const [issues, setIssues] = useState(null);
  const [projects, setProjects] = useState(null);

  const [selectedProjectId, setSelectedProjectId] = useState("All");
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAssignee, setFilterAssignee] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");

  const loading = issues === null || projects === null;

  useEffect(() => {
    let cancelled = false;

    if (!authUser?.userId) return;

    Promise.all([getIssuesByOwner(authUser.userId), getProjectsByOwner(authUser.userId)])
      .then(([issuesData, projectsData]) => {
        if (cancelled) return;
        setIssues(issuesData || []);
        setProjects(projectsData || []);
        setError(""); // clears error asynchronously (no sync setState in effect body)
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || "Something went wrong");
        setIssues([]); // stop spinner on error
        setProjects([]);
      });

    return () => {
      cancelled = true;
    };
  }, [authUser?.userId]);

  const selectedProject =
    selectedProjectId === "All"
      ? null
      : (projects || []).find((project) => project.id?.toString() === selectedProjectId);

  const filteredIssues = (issues || []).filter((issue) => {
    const matchesProject =
      selectedProjectId === "All" || issue.project?.toString() === selectedProjectId;

    const matchesSearch =
      !searchTerm ||
      new RegExp(searchTerm, "i").test(issue.summary) ||
      new RegExp(searchTerm, "i").test(issue.description);

    const matchesAssignee =
      filterAssignee === "All" || issue.assignee === parseInt(filterAssignee, 10);

    const matchesPriority = filterPriority === "All" || issue.priority === filterPriority;

    return matchesProject && matchesSearch && matchesAssignee && matchesPriority;
  });

  const issuesByStatus = {
    [Status.TODO]: filteredIssues.filter((i) => i.status === Status.TODO),
    [Status.DEVELOPMENT]: filteredIssues.filter((i) => i.status === Status.DEVELOPMENT),
    [Status.TESTING]: filteredIssues.filter((i) => i.status === Status.TESTING),
    [Status.COMPLETED]: filteredIssues.filter((i) => i.status === Status.COMPLETED),
  };

  const handleIssueClick = (issueId) => navigate(`/issue-details/${issueId}`);

  // Redirect without an effect
  if (!authUser) return <Navigate to="/login" replace />;

  return (
    <div className="dashboard-page">
      <SideBar user={authUser} />

      <div className="dashboard-content">
        <Header searchTerm={searchTerm} onSearchChange={setSearchTerm} />

        <div className="dashboard-main">
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <div className="dashboard-card mb-4 p-3">
            <h6 className="dashboard-card-title">
              PROJECT DASHBOARD
            </h6>

            {(projects || []).length === 0 ? (
              <p className="dashboard-no-data">No projects found for this owner.</p>
            ) : (
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-semibold dashboard-label">
                    Project Name
                  </label>
                  <select
                    className="form-select dashboard-filter-control"
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                  >
                    <option value="All">All</option>
                    {(projects || []).map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.projectName}
                      </option>
                    ))}
                  </select>

                  {selectedProject && (
                    <small className="dashboard-date-info">
                      Start: {formatDate(selectedProject?.startDate) || "—"} | End:{" "}
                      {formatDate(selectedProject?.endDate) || "—"}
                    </small>
                  )}
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label fw-semibold dashboard-label">
                    Project Owner Name
                  </label>
                  <input className="form-control dashboard-filter-control" value={authUser?.name || ""} disabled />
                </div>
              </div>
            )}

            <hr className="dashboard-divider" />

            <SearchBar
              filterAssignee={filterAssignee}
              onFilterAssigneeChange={setFilterAssignee}
              filterPriority={filterPriority}
              onFilterPriorityChange={setFilterPriority}
              assignees={[...new Set((issues || []).map((i) => i.assignee))]}
            />
          </div>

          {loading ? (
            <div className="dashboard-loading">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="row">
              {Object.entries(issuesByStatus).map(([status, statusIssues]) => (
                <div key={status} className="col-12 col-md-6 col-lg-3">
                  <div className="mb-3">
                    <IssueStatus
                      title={status}
                      count={statusIssues.length}
                      color={STATUS_COLOR_MAP[status]}
                    />
                  </div>

                  {statusIssues.length > 0 ? (
                    statusIssues.map((issue) => (
                      <div key={issue.id} className="mb-3">
                        <IssueCard
                          issue={issue}
                          onClick={() => handleIssueClick(issue.id)}
                        />
                      </div>
                    ))
                  ) : (
                    <p className="dashboard-no-issues">
                      No issues in {status.toLowerCase()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectOwnerDashboard;
