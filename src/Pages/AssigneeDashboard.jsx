import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getIssuesByAssignee } from "../services/issueService";
import { Status, STATUS_COLOR_MAP } from "../constants/issue.js";
import Header from "../components/Header";
import IssueCard from "../components/IssueCard";
import IssueStatus from "../components/IssueStatus";
import SideBar from "../components/SideBar";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const AssigneeDashboard = () => {
	const navigate = useNavigate();
	const { user: authUser } = useAuth();
	const [issues, setIssues] = useState([]);
	const [error, setError] = useState("");
	const [searchTerm, setSearchTerm] = useState("");

	useEffect(() => {
		if (!authUser) {
			navigate("/login");
			return;
		}

		getIssuesByAssignee(authUser.userId)
			.then((issuesData) => {
				setIssues(issuesData || []);
				setError("");
			})
			.catch((err) => setError(err.message));
	}, [authUser, navigate]);

	const filteredIssues = useMemo(() => {
		if (!searchTerm) return issues;
		let regex = null;
		try {
			regex = new RegExp(searchTerm, "i");
		} catch {
			return [];
		}
		return issues.filter(
			(issue) =>
				regex.test(issue.summary || "") || regex.test(issue.description || "")
		);
	}, [issues, searchTerm]);

	const issuesByStatus = {
		[Status.TODO]: filteredIssues.filter((i) => i.status === Status.TODO),
		[Status.DEVELOPMENT]: filteredIssues.filter(
			(i) => i.status === Status.DEVELOPMENT
		),
		[Status.TESTING]: filteredIssues.filter((i) => i.status === Status.TESTING),
		[Status.COMPLETED]: filteredIssues.filter(
			(i) => i.status === Status.COMPLETED
		),
	};

	const handleIssueClick = (issueId) => {
		navigate(`/issue-details/${issueId}`);
	};

	if (!authUser) {
		return (
			<div className="d-flex justify-content-center align-items-center dashboard-loading">
				<div className="spinner-border dashboard-spinner" role="status">
					<span className="visually-hidden">Loading...</span>
				</div>
			</div>
		);
	}

	return (
		<div className="dashboard-page">
			{/* Sidebar */}
			<SideBar user={authUser} variant="assignee" />

			{/* Main Content */}
			<div className="dashboard-content">
				<Header searchTerm={searchTerm} onSearchChange={setSearchTerm} />

				<div className="dashboard-main">
					{error && (
						<div className="alert alert-danger" role="alert">
							{error}
						</div>
					)}

					<div className="row">
						{Object.entries(issuesByStatus).map(
							([status, statusIssues]) => (
								<div key={status} className="col-12 col-md-6 col-lg-3">
									<div className="dashboard-status-column">
										<IssueStatus
											title={status}
											count={statusIssues.length}
											color={
												status === Status.TODO
													? "#DA291C"
													: status === Status.DEVELOPMENT
													? "#FFD100"
													: status === Status.TESTING
													? "#00A9E0"
													: "#43B02A"
											}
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
										<p className="dashboard-empty-state">
											No issues in {status.toLowerCase()}
										</p>
									)}
								</div>
							)
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default AssigneeDashboard;
