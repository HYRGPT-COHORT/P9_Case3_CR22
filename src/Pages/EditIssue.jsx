import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Priority, Status } from "../constants/issue.js";
import { REGEX_PATTERNS } from "../constants/validation.js";
import { getIssueById, updateIssue } from "../services/issueService";
import { getProjectsByOwner } from "../services/projectService";
import { getAllUsers } from "../services/userService";

import Header from "../components/Header";
import SideBar from "../components/SideBar";
import { useAuth } from "../context/AuthContext";

import "./EditIssue.css";

const emptyValues = {
	summary: "",
	type: "",
	project: "",
	description: "",
	priority: "",
	assignee: "",
	status: "",
	tags: "",
	storyPoint: "",
	sprint: "",
};

const validate = (vals) => {
	const nextErrors = {};

	// Summary: Min 5, Max 100, Required
	if (!vals.summary.trim()) {
		nextErrors.summary = "Summary is required.";
	} else if (vals.summary.length < 5) {
		nextErrors.summary = "Summary must be at least 5 characters.";
	} else if (vals.summary.length > 100) {
		nextErrors.summary = "Summary must be at most 100 characters.";
	} else if (!REGEX_PATTERNS.NAME_PROJECT_SUMMARY.test(vals.summary)) {
		nextErrors.summary = "Only letters, numbers, spaces and - / | . are allowed.";
	}

	// Project: Required
	if (!vals.project) nextErrors.project = "Project is required.";

	// Type: Required
	if (!vals.type) nextErrors.type = "Type is required.";

	// Priority: Required
	if (!vals.priority) nextErrors.priority = "Priority is required.";

	// Description: Min 10, Max 500, Required
	if (!vals.description.trim()) {
		nextErrors.description = "Description is required.";
	} else if (vals.description.length < 10) {
		nextErrors.description = "Description must be at least 10 characters.";
	} else if (vals.description.length > 500) {
		nextErrors.description = "Description must be at most 500 characters.";
	}

	// Assignee: Required
	if (!vals.assignee) nextErrors.assignee = "Assignee is required.";

	// Sprint: Required, positive integer
	if (!vals.sprint) {
		nextErrors.sprint = "Sprint is required.";
	} else if (!Number.isInteger(Number(vals.sprint)) || Number(vals.sprint) < 1) {
		nextErrors.sprint = "Sprint must be a positive number.";
	}

	// Status: Required
	if (!vals.status) nextErrors.status = "Status is required.";

	// Tags: Optional
	if (vals.tags && vals.tags.length > 100) {
		nextErrors.tags = "Tags must be at most 100 characters.";
	}

	// Story Point: Required, positive integer
	if (!vals.storyPoint) {
		nextErrors.storyPoint = "Story Point is required.";
	} else if (
		!Number.isInteger(Number(vals.storyPoint)) ||
		Number(vals.storyPoint) < 1
	) {
		nextErrors.storyPoint = "Story Point must be a positive number.";
	}

	return nextErrors;
};

const EditIssue = () => {
	const navigate = useNavigate();
	const { issueId } = useParams();
	const { user: authUser } = useAuth();

	const [user, setUser] = useState(null);
	const [values, setValues] = useState(emptyValues);
	const [touched, setTouched] = useState({});
	const [loading, setLoading] = useState(false);
	const [submitError, setSubmitError] = useState("");
	const [projects, setProjects] = useState([]);
	const [users, setUsers] = useState([]);
	const [searchTerm, setSearchTerm] = useState("");
	const [isLoadingData, setIsLoadingData] = useState(true);
	const [originalIssue, setOriginalIssue] = useState(null);

	useEffect(() => {
		if (!authUser) {
			navigate("/login");
			return;
		}

		setUser(authUser);

		Promise.all([
			getProjectsByOwner(authUser.userId),
			getAllUsers(),
			getIssueById(issueId),
		])
			.then(([projectsData, usersData, issueData]) => {
				setProjects(projectsData || []);
				const assignees = (usersData || []).filter(
					(u) => (u?.role || "").toLowerCase() === "assignee"
				);
				setUsers(assignees);

				setOriginalIssue(issueData);

				setValues({
					summary: issueData.summary || "",
					type: issueData.type || "",
					project: issueData.project || "",
					description: issueData.description || "",
					priority: issueData.priority || "",
					assignee: issueData.assignee || "",
					status: issueData.status || Status.TODO,
					tags: issueData.tags || "",
					storyPoint: issueData.storyPoint || "",
					sprint: issueData.sprint || "",
				});

				setIsLoadingData(false);
			})
			.catch((err) => {
				setSubmitError(err?.response?.data?.message || err.message);
				setIsLoadingData(false);
			});
	}, [authUser, navigate, issueId]);

	// Derived (memoized) validation
	const errors = useMemo(() => validate(values), [values]);
	const isFormValid = useMemo(() => Object.keys(errors).length === 0, [errors]);

	const handleChange = (e) => {
		const { name, value } = e.target;
		setValues((prev) => ({ ...prev, [name]: value }));
	};

	const handleBlur = (e) => {
		const { name } = e.target;
		setTouched((prev) => ({ ...prev, [name]: true }));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		setTouched({
			summary: true,
			type: true,
			project: true,
			description: true,
			priority: true,
			assignee: true,
			status: true,
			tags: true,
			storyPoint: true,
			sprint: true,
		});

		// No validate() call or setErrors() needed
		if (!isFormValid) return;

		setSubmitError("");
		setLoading(true);

		try {
			const payload = {
				summary: values.summary.trim(),
				type: values.type,
				project: Number(values.project),
				description: values.description.trim(),
				priority: values.priority,
				assignee: Number(values.assignee),
				status: values.status,
				tags: values.tags.trim(),
				storyPoint: Number(values.storyPoint),
				sprint: Number(values.sprint),
				createdBy: originalIssue?.createdBy,
			};

			await updateIssue(issueId, payload);
			navigate("/project-dashboard");
		} catch (err) {
			setSubmitError(err?.response?.data?.message || err.message);
		} finally {
			setLoading(false);
		}
	};

	const handleReset = () => {
		if (!originalIssue) return;
		setValues({
			summary: originalIssue.summary || "",
			type: originalIssue.type || "",
			project: originalIssue.project || "",
			description: originalIssue.description || "",
			priority: originalIssue.priority || "",
			assignee: originalIssue.assignee || "",
			status: originalIssue.status || Status.TODO,
			tags: originalIssue.tags || "",
			storyPoint: originalIssue.storyPoint || "",
			sprint: originalIssue.sprint || "",
		});
		setTouched({});
		setSubmitError("");
	};

	const showLoading = isLoadingData;

	if (showLoading) {
		return (
			<div className="create-page">
				<SideBar user={user} />
				<div className="create-content">
					<Header searchTerm={searchTerm} onSearchChange={setSearchTerm} showSearch={false} />
					<div className="create-main">
						<div className="alert alert-info">Loading issue details...</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="create-page">
			<SideBar user={user} />
			<div className="create-content">
				<Header searchTerm={searchTerm} onSearchChange={setSearchTerm} showSearch={false} />
				<div className="create-main">
					<div className="create-card rounded p-4">
						<h5 className="create-title">Edit Issue</h5>

						{submitError && (
							<div className="alert alert-danger" role="alert">
								{submitError}
							</div>
						)}

						<form onSubmit={handleSubmit}>
							<div className="row">
								<div className="col-md-6">
									<div className="mb-3">
										<label className="form-label fw-semibold create-label">
											Summary
										</label>
										<input
											name="summary"
											className={`form-control create-form-control ${
												touched.summary && errors.summary ? "is-invalid" : ""
											}`}
											value={values.summary}
											onChange={handleChange}
											onBlur={handleBlur}
											maxLength={100}
											placeholder="Enter summary"
										/>
										{touched.summary && errors.summary && (
											<div className="invalid-feedback">{errors.summary}</div>
										)}
										<small className="text-muted">{values.summary.length}/100</small>
									</div>

									<div className="mb-3">
										<label className="form-label fw-semibold create-label">
											Project
										</label>
										<select
											name="project"
											className={`form-select create-form-control ${
												touched.project && errors.project ? "is-invalid" : ""
											}`}
											value={values.project}
											onChange={handleChange}
											onBlur={handleBlur}
										>
											<option value="">Select project</option>
											{projects.map((project) => (
												<option key={project.id} value={project.id}>
													{project.projectName}
												</option>
											))}
										</select>
										{touched.project && errors.project && (
											<div className="invalid-feedback">{errors.project}</div>
										)}
									</div>

									<div className="mb-3">
										<label className="form-label fw-semibold create-label">Type</label>
										<select
											name="type"
											className={`form-select create-form-control ${
												touched.type && errors.type ? "is-invalid" : ""
											}`}
											value={values.type}
											onChange={handleChange}
											onBlur={handleBlur}
										>
											<option value="">Select type</option>
											<option value="TASK">TASK</option>
											<option value="BUG">BUG</option>
											<option value="FEATURE">FEATURE</option>
										</select>
										{touched.type && errors.type && (
											<div className="invalid-feedback">{errors.type}</div>
										)}
									</div>

									<div className="mb-3">
										<label className="form-label fw-semibold create-label">
											Priority
										</label>
										<select
											name="priority"
											className={`form-select create-form-control ${
												touched.priority && errors.priority ? "is-invalid" : ""
											}`}
											value={values.priority}
											onChange={handleChange}
											onBlur={handleBlur}
										>
											<option value="">Select priority</option>
											{Object.values(Priority).map((p) => (
												<option key={p} value={p}>
													{p}
												</option>
											))}
										</select>
										{touched.priority && errors.priority && (
											<div className="invalid-feedback">{errors.priority}</div>
										)}
									</div>
								</div>

								<div className="col-md-6">
									<div className="mb-3">
										<label className="form-label fw-semibold create-label">
											Description
										</label>
										<textarea
											name="description"
											className={`form-control create-form-control ${
												touched.description && errors.description ? "is-invalid" : ""
											}`}
											value={values.description}
											onChange={handleChange}
											onBlur={handleBlur}
											maxLength={500}
											rows="4"
											placeholder="Enter description"
										/>
										{touched.description && errors.description && (
											<div className="invalid-feedback">{errors.description}</div>
										)}
										<small className="text-muted">
											{values.description.length}/500
										</small>
									</div>

									<div className="mb-3">
										<label className="form-label fw-semibold create-label">
											Assignee
										</label>
										<select
											name="assignee"
											className={`form-select create-form-control ${
												touched.assignee && errors.assignee ? "is-invalid" : ""
											}`}
											value={values.assignee}
											onChange={handleChange}
											onBlur={handleBlur}
										>
											<option value="">Select assignee</option>
											{users.map((u) => (
												<option key={u.userId} value={u.userId}>
													{u.name}
												</option>
											))}
										</select>
										{touched.assignee && errors.assignee && (
											<div className="invalid-feedback">{errors.assignee}</div>
										)}
									</div>

									<div className="mb-3">
										<label className="form-label fw-semibold create-label">Sprint</label>
										<input
											name="sprint"
											type="number"
											className={`form-control create-form-control ${
												touched.sprint && errors.sprint ? "is-invalid" : ""
											}`}
											value={values.sprint}
											onChange={handleChange}
											onBlur={handleBlur}
											min="1"
											placeholder="Enter sprint number"
										/>
										{touched.sprint && errors.sprint && (
											<div className="invalid-feedback">{errors.sprint}</div>
										)}
									</div>

									<div className="mb-3">
										<label className="form-label fw-semibold create-label">Status</label>
										<select
											name="status"
											className={`form-select create-form-control ${
												touched.status && errors.status ? "is-invalid" : ""
											}`}
											value={values.status}
											onChange={handleChange}
											onBlur={handleBlur}
										>
											<option value="">Select status</option>
											{Object.values(Status).map((s) => (
												<option key={s} value={s}>
													{s}
												</option>
											))}
										</select>
										{touched.status && errors.status && (
											<div className="invalid-feedback">{errors.status}</div>
										)}
									</div>
								</div>

								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">Tags</label>
									<input
										name="tags"
										className={`form-control create-form-control ${
											touched.tags && errors.tags ? "is-invalid" : ""
										}`}
										value={values.tags}
										onChange={handleChange}
										onBlur={handleBlur}
										maxLength={100}
										placeholder="Enter tags (comma-separated)"
									/>
									{touched.tags && errors.tags && (
										<div className="invalid-feedback">{errors.tags}</div>
									)}
									<small className="text-muted">{values.tags.length}/100</small>
								</div>

								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">
										Story Point
									</label>
									<input
										name="storyPoint"
										type="number"
										className={`form-control create-form-control ${
											touched.storyPoint && errors.storyPoint ? "is-invalid" : ""
										}`}
										value={values.storyPoint}
										onChange={handleChange}
										onBlur={handleBlur}
										min="1"
										placeholder="Enter story point"
									/>
									{touched.storyPoint && errors.storyPoint && (
										<div className="invalid-feedback">{errors.storyPoint}</div>
									)}
								</div>
							</div>

							<div className="d-flex gap-2 mt-4 justify-content-end">
								<button
									type="button"
									className="btn create-cancel-btn"
									onClick={handleReset}
									disabled={loading}
								>
									RESET
								</button>
								<button
									type="submit"
									className="btn create-submit-btn"
									disabled={!isFormValid || loading}
								>
									{loading ? "Saving..." : "EDIT"}
								</button>
							</div>
						</form>
					</div>
				</div>
			</div>
		</div>
	);
};

export default EditIssue;
