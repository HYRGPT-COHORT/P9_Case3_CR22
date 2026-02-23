import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Issue from "../models/Issue";
import { IssueType, Priority, Status } from "../constants/issue.js";
import { REGEX_PATTERNS } from "../constants/validation.js";
import { createIssue } from "../services/issueService";
import { getProjectsByOwner } from "../services/projectService";
import { getAllUsers } from "../services/userService";

import Header from "../components/Header";
import SideBar from "../components/SideBar";
import { useAuth } from "../context/AuthContext";

import "./CreateForm.css";

const initialValues = {
	summary: "",
	type: "",
	project: "",
	description: "",
	priority: "",
	assignee: "",
	tags: "",
	storyPoint: "",
	sprint: "",
};

const isPrime = (value) => {
	const num = Number(value);
	if (!Number.isInteger(num) || num < 2) return false;
	for (let i = 2; i <= Math.sqrt(num); i += 1) {
		if (num % i === 0) return false;
	}
	return true;
};

const validate = (vals) => {
	const nextErrors = {};
	const summaryTrim = (vals.summary || "").trim();

	if (!summaryTrim) {
		nextErrors.summary = "Summary is required.";
	} else if (summaryTrim.length > 150) {
		nextErrors.summary = "Summary must be at most 150 characters.";
	} else if (!REGEX_PATTERNS.NAME_PROJECT_SUMMARY.test(summaryTrim)) {
		nextErrors.summary = "Only letters, numbers, spaces and - / | . are allowed.";
	}

	if (!vals.type) nextErrors.type = "Type is required.";
	if (!vals.project) nextErrors.project = "Project is required.";

	if (vals.description && vals.description.length > 500) {
		nextErrors.description = "Description must be at most 500 characters.";
	}

	if (!vals.priority) nextErrors.priority = "Priority is required.";
	if (!vals.assignee) nextErrors.assignee = "Assignee is required.";

	if (vals.tags && vals.tags.length > 100) {
		nextErrors.tags = "Tags must be at most 100 characters.";
	}

	if (!vals.storyPoint) {
		nextErrors.storyPoint = "Story Point is required.";
	} else if (!isPrime(vals.storyPoint)) {
		nextErrors.storyPoint = "Story Point must be a prime number.";
	}

	if (!vals.sprint) {
		nextErrors.sprint = "Sprint is required.";
	} else if (!Number.isInteger(Number(vals.sprint)) || Number(vals.sprint) < 1) {
		nextErrors.sprint = "Sprint must be a positive number.";
	}

	return nextErrors;
};

const CreateIssue = () => {
	const navigate = useNavigate();
	const { user: authUser } = useAuth();

	const [user, setUser] = useState(null);
	const [values, setValues] = useState(initialValues);
	const [touched, setTouched] = useState({});
	const [loading, setLoading] = useState(false);
	const [submitError, setSubmitError] = useState("");
	const [projects, setProjects] = useState([]);
	const [users, setUsers] = useState([]);
	const [searchTerm, setSearchTerm] = useState("");

	useEffect(() => {
		if (!authUser) {
			navigate("/login");
			return;
		}
		setUser(authUser);

		Promise.all([getProjectsByOwner(authUser.userId), getAllUsers()])
			.then(([projectsData, usersData]) => {
				setProjects(projectsData || []);
				const assignees = (usersData || []).filter(
					(u) => (u?.role || "").toLowerCase() === "assignee"
				);
				setUsers(assignees);
			})
			.catch((err) => {
				setSubmitError(err?.response?.data?.message || err.message);
			});
	}, [authUser, navigate]);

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
			tags: true,
			storyPoint: true,
			sprint: true,
		});

		// No setErrors needed; errors already derived from values
		if (!isFormValid) return;

		setSubmitError("");
		setLoading(true);

		try {
			const payload = Issue.fromForm({
				summary: values.summary.trim(),
				type: values.type,
				project: Number(values.project),
				description: values.description.trim(),
				priority: values.priority,
				assignee: Number(values.assignee),
				createdBy: user?.userId,
				tags: values.tags.trim(),
				storyPoint: Number(values.storyPoint),
				sprint: Number(values.sprint),
				status: Status.TODO,
			}).toPayload();

			await createIssue(payload);
			navigate("/project-dashboard");
		} catch (err) {
			setSubmitError(err?.response?.data?.message || err.message);
		} finally {
			setLoading(false);
		}
	};

	const handleReset = () => {
		setValues(initialValues);
		setTouched({});
		setSubmitError("");
	};

	return (
		<div className="create-page">
			<SideBar user={user} />
			<div className="create-content">
				<Header searchTerm={searchTerm} onSearchChange={setSearchTerm} showSearch={false} />
				<div className="create-main">
					<div className="create-card rounded p-4">
						<h5 className="create-title">Create Issue</h5>

						{submitError && (
							<div className="alert alert-danger" role="alert">
								{submitError}
							</div>
						)}

						<form onSubmit={handleSubmit}>
							<div className="row">
								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">Summary</label>
									<input
										name="summary"
										className={`form-control create-form-control ${
											touched.summary && errors.summary ? "is-invalid" : ""
										}`}
										value={values.summary}
										onChange={handleChange}
										onBlur={handleBlur}
										maxLength={150}
										placeholder="Enter summary"
									/>
									{touched.summary && errors.summary && (
										<div className="invalid-feedback">{errors.summary}</div>
									)}
								</div>

								<div className="col-md-6 mb-3">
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
										{Object.values(IssueType).map((type) => (
											<option key={type} value={type}>
												{type}
											</option>
										))}
									</select>
									{touched.type && errors.type && (
										<div className="invalid-feedback">{errors.type}</div>
									)}
								</div>

								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">Project</label>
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

								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">Priority</label>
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
										{Object.values(Priority).map((priority) => (
											<option key={priority} value={priority}>
												{priority}
											</option>
										))}
									</select>
									{touched.priority && errors.priority && (
										<div className="invalid-feedback">{errors.priority}</div>
									)}
								</div>

								<div className="col-md-12 mb-3">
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
										rows={3}
										placeholder="Enter description"
									/>
									{touched.description && errors.description && (
										<div className="invalid-feedback">{errors.description}</div>
									)}
								</div>

								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">Assignee</label>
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
										{users.map((assignee) => (
											<option
												key={assignee.userId || assignee.id}
												value={assignee.userId || assignee.id}
											>
												{assignee.name || assignee.username || assignee.email}
											</option>
										))}
									</select>
									{touched.assignee && errors.assignee && (
										<div className="invalid-feedback">{errors.assignee}</div>
									)}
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
										placeholder="Enter tags"
									/>
									{touched.tags && errors.tags && (
										<div className="invalid-feedback">{errors.tags}</div>
									)}
								</div>

								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">Sprint</label>
									<input
										name="sprint"
										className={`form-control create-form-control ${
											touched.sprint && errors.sprint ? "is-invalid" : ""
										}`}
										value={values.sprint}
										onChange={handleChange}
										onBlur={handleBlur}
										placeholder="Enter sprint"
									/>
									{touched.sprint && errors.sprint && (
										<div className="invalid-feedback">{errors.sprint}</div>
									)}
								</div>

								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">
										Story Point
									</label>
									<input
										name="storyPoint"
										className={`form-control create-form-control ${
											touched.storyPoint && errors.storyPoint ? "is-invalid" : ""
										}`}
										value={values.storyPoint}
										onChange={handleChange}
										onBlur={handleBlur}
										placeholder="Enter story points"
									/>
									{touched.storyPoint && errors.storyPoint && (
										<div className="invalid-feedback">{errors.storyPoint}</div>
									)}
								</div>
							</div>

							<div className="d-flex justify-content-end gap-2 mt-3">
								<button
									type="button"
									className="btn create-cancel-btn"
									onClick={handleReset}
									disabled={loading}
								>
									Reset
								</button>
								<button
									type="submit"
									className="btn create-submit-btn"
									disabled={!isFormValid || loading}
								>
									{loading ? "Creating..." : "Create"}
								</button>
							</div>
						</form>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CreateIssue;
