import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getIssueById, updateIssue } from "../services/issueService";
import { getUserById } from "../services/userService";
import { Status } from "../constants/issue.js";
import { formatDate } from "../utils/formatters";
import Header from "../components/Header";
import SideBar from "../components/SideBar";
import { useAuth } from "../context/AuthContext";

const IssueDetails = () => {
	const { issueId } = useParams();
	const navigate = useNavigate();
	const { user: authUser } = useAuth();
	const [user, setUser] = useState(null);
	const [issue, setIssue] = useState(null);
	const [assignee, setAssignee] = useState(null);
	//issue load state
	const [loading, setLoading] = useState(false);
	//for issue load
	const [error, setError] = useState("");
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedStatus, setSelectedStatus] = useState("");
	const [statusUpdating, setStatusUpdating] = useState(false);
	//for status update
	const [statusError, setStatusError] = useState("");
	const isAssignee = (user?.role || "").toLowerCase() === "assignee";

	useEffect(() => {
		if (!authUser) {
			navigate("/login");
			return;
		}
		setUser(authUser);
	}, [authUser, navigate]);

	useEffect(() => {
		if (!issueId) return;
		setLoading(true);
		getIssueById(issueId)
			.then((data) => {
				setIssue(data || null);
				setSelectedStatus(data?.status || "");
				if (data?.assignee) {
					return getUserById(data.assignee);
				}
				return null;
			})
			.then((assigneeData) => {
				setAssignee(assigneeData || null);
			})
			.catch((err) => {
				setError(err?.response?.data?.message || err.message);
			})
			.finally(() => setLoading(false));
	}, [issueId]);

	const handleStatusChange = async (nextStatus) => {
		if (!issue || !isAssignee) return;
		setSelectedStatus(nextStatus);
		setStatusError("");
		setStatusUpdating(true);
		try {
			const sprintValue = Number.isFinite(Number(issue.sprint))
				? Number(issue.sprint)
				: issue.sprint;
			const storyPointValue = Number.isFinite(Number(issue.storyPoint))
				? Number(issue.storyPoint)
				: issue.storyPoint;
			const payload = {
				summary: issue.summary,
				type: issue.type,
				project: Number(issue.project),
				description: issue.description,
				priority: issue.priority,
				assignee: Number(issue.assignee),
				status: nextStatus,
				tags: issue.tags || "",
				storyPoint: storyPointValue,
				sprint: sprintValue,
				createdBy: issue.createdBy,
			};

			const updated = await updateIssue(issue.id, payload);
			setIssue(updated || { ...issue, status: nextStatus });
		} catch (err) {
			setStatusError(err?.response?.data?.message || err.message);
			setSelectedStatus(issue.status || "");
		} finally {
			setStatusUpdating(false);
		}
	};

	const theme = {
		sidebarWidth: 270,
		pageBg: "linear-gradient(180deg, #0B1220 0%, #0A0F1A 55%, #070B12 100%)",
		surface: "rgba(255, 255, 255, 0.04)",
		border: "rgba(255, 255, 255, 0.10)",
		text: "rgba(255, 255, 255, 0.92)",
		subtext: "rgba(255, 255, 255, 0.65)",
		shadow: "0 18px 50px rgba(0,0,0,0.45)",
		radius: 14,
		radiusSm: 10,
		accent: "#86BC25",
	};

	return (
		<div style={{ display: "flex", minHeight: "100vh", background: theme.pageBg }}>
			<SideBar user={user} variant={isAssignee ? "assignee" : undefined} />
			<div style={{ marginLeft: theme.sidebarWidth, flex: 1, overflowY: "auto", color: theme.text }}>
				<Header searchTerm={searchTerm} onSearchChange={setSearchTerm} showSearch={false} />
				<div style={{ padding: "26px" }}>
					{error && (
						<div className="alert alert-danger" role="alert">
							{error}
						</div>
					)}
					{statusError && (
						<div className="alert alert-danger" role="alert">
							{statusError}
						</div>
					)}

					{loading || !issue ? (
						<div className="text-center mt-5">
							<div className="spinner-border" role="status" style={{ color: "rgba(255,255,255,0.75)" }}>
								<span className="visually-hidden">Loading...</span>
							</div>
						</div>
					) : (
						<div
							className="rounded p-4"
							style={{ 
								background: theme.surface, 
								border: `1px solid ${theme.border}`,
								boxShadow: theme.shadow,
								borderRadius: theme.radius 
							}}
						>
							<div style={{ marginBottom: "10px", fontSize: "0.9rem" }}>
								{isAssignee ? (
									<Link to="/assignee-dashboard" style={{ textDecoration: "none", color: theme.subtext }}>
										Issue Dashboard
									</Link>
								) : (
									<Link to="/project-dashboard" style={{ textDecoration: "none", color: theme.subtext }}>
										Project Board
									</Link>
								)}
								<span style={{ margin: "0 6px", color: theme.subtext }}>/</span>
								<span style={{ color: theme.subtext }}>Issue Details</span>
							</div>

							<div className="row">
								<div className="col-lg-8">
									<h4 style={{ color: theme.accent, fontWeight: 900, letterSpacing: "0.6px", textTransform: "uppercase" }}>{issue.summary}</h4>
									<p style={{ color: theme.subtext, marginBottom: "20px" }}>
										<strong style={{ color: theme.text }}>Description:</strong> {issue.description}
									</p>

									<div style={{ display: "flex", gap: "30px", flexWrap: "wrap" }}>
										<div>
											<strong style={{ color: theme.text }}>Details</strong>
											<div style={{ marginTop: "10px", color: theme.subtext }}>
												<div>Type: {issue.type}</div>
												<div>
													Tags:{" "}
													{issue.tags ? (
														<span className="badge bg-success ms-1">{issue.tags}</span>
													) : (
														<span className="text-muted">None</span>
													)}
												</div>
												<div>Story Points: {issue.storyPoint}</div>
											</div>
										</div>
										<div>
											<strong style={{ color: theme.text }}>Timeline</strong>
											<div style={{ marginTop: "10px", color: theme.subtext }}>
												<div>Sprint: {issue.sprint}</div>
												<div>Priority: {issue.priority}</div>
											</div>
										</div>
									</div>
								</div>

								<div className="col-lg-4">
									{!isAssignee && (
										<button
											type="button"
											className="btn mb-3"
											style={{
												background: `linear-gradient(90deg, ${theme.accent} 0%, #C4D600 100%)`,
												color: "#0B1220",
												border: "none",
												borderRadius: theme.radiusSm,
												fontWeight: 800,
												boxShadow: "0 10px 20px rgba(134, 188, 37, 0.18)"
											}}
											onClick={() => navigate(`/edit-issue/${issue.id}`)}
										>
											Edit Issue
										</button>
									)}

									<div className="border rounded p-3" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
										{isAssignee ? (
											<div>
												<label className="form-label fw-semibold" style={{ color: theme.subtext }}>Status</label>
												<select
													className="form-select"
													style={{
														backgroundColor: "rgba(255,255,255,0.03)",
														color: theme.text,
														borderColor: theme.border
													}}
													value={selectedStatus}
													onChange={(e) => handleStatusChange(e.target.value)}
													disabled={statusUpdating}
												>
													{Object.values(Status).map((status) => (
														<option key={status} value={status}>
															{status}
														</option>
													))}
												</select>
												{statusUpdating && (
													<small className="text-muted">Updating status...</small>
												)}
											</div>
										) : (
											<div style={{ color: theme.subtext }}>
												<div className="mb-2"><strong style={{ color: theme.text }}>Status:</strong> {issue.status}</div>
												<div className="mb-2"><strong style={{ color: theme.text }}>Assignee:</strong> {assignee?.name || ""}</div>
												<div className="mb-2"><strong style={{ color: theme.text }}>Created On:</strong> {formatDate(issue.createdOn)}</div>
												<div><strong style={{ color: theme.text }}>Last Updated:</strong> {formatDate(issue.lastUpdated)}</div>
											</div>
										)}
									</div>
								</div>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default IssueDetails;