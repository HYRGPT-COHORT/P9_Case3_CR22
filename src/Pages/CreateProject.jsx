import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { createProject } from "../services/projectService";
import { getAllUsers } from "../services/userService";
import { REGEX_PATTERNS } from "../constants/validation.js";

import Header from "../components/Header";
import SideBar from "../components/SideBar";
import { useAuth } from "../context/AuthContext";

import "./CreateForm.css";

const computeErrors = ({ projectName, projectOwner, startDate, endDate }) => {
	const nextErrors = {};
	const name = (projectName || "").trim();

	if (!name) {
		nextErrors.projectName = "Project Name is required.";
	} else if (name.length < 2 || name.length > 150) {
		nextErrors.projectName = "Project Name must be between 2 and 150 characters.";
	} else if (!REGEX_PATTERNS.NAME_PROJECT_SUMMARY.test(name)) {
		nextErrors.projectName =
			"Only letters, numbers, spaces and - / | . are allowed.";
	}

	if (!projectOwner) {
		nextErrors.projectOwner = "Project Owner is required.";
	}

	if (!startDate) {
		nextErrors.startDate = "Start Date is required.";
	}

	if (!endDate) {
		nextErrors.endDate = "End Date is required.";
	} else if (startDate && endDate < startDate) {
		nextErrors.endDate = "End Date cannot be earlier than Start Date.";
	}

	return nextErrors;
};

const CreateProject = () => {
	const navigate = useNavigate();
	const { user: authUser } = useAuth();

	const [user, setUser] = useState(null);
	const [users, setUsers] = useState([]);

	// Controlled form state
	const [values, setValues] = useState({
		projectName: "",
		projectOwner: "",
		startDate: "",
		endDate: "",
	});

	const [touched, setTouched] = useState({});
	const [loading, setLoading] = useState(false);
	const [submitError, setSubmitError] = useState("");
	const [searchTerm, setSearchTerm] = useState("");

	useEffect(() => {
		if (!authUser) {
			navigate("/login");
			return;
		}
		setUser(authUser);

		getAllUsers()
			.then((data) => {
				const owners = (data || []).filter((u) => {
					const role = (u?.role || "").toLowerCase();
					return role !== "assignee";
				});
				setUsers(owners);
			})
			.catch((err) => {
				setSubmitError(err?.response?.data?.message || err.message);
			});
	}, [authUser, navigate]);

	const errors = useMemo(() => computeErrors(values), [values]);
	const isValid = useMemo(() => Object.keys(errors).length === 0, [errors]);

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
			projectName: true,
			projectOwner: true,
			startDate: true,
			endDate: true,
		});

		if (!isValid) return;

		setSubmitError("");
		setLoading(true);

		try {
			await createProject({
				projectName: values.projectName.trim(),
				projectOwner: Number(values.projectOwner),
				startDate: values.startDate,
				endDate: values.endDate,
			});
			navigate("/project-dashboard");
		} catch (err) {
			setSubmitError(err?.response?.data?.message || err.message);
		} finally {
			setLoading(false);
		}
	};

	const handleReset = () => {
		setValues({ projectName: "", projectOwner: "", startDate: "", endDate: "" });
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
						<h5 className="create-title">Create Project</h5>

						{submitError && (
							<div className="alert alert-danger" role="alert">
								{submitError}
							</div>
						)}

						<form onSubmit={handleSubmit}>
							<div className="row">
								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">
										Project Name
									</label>
									<input
										name="projectName"
										value={values.projectName}
										onChange={handleChange}
										onBlur={handleBlur}
										className={`form-control create-form-control ${
											touched.projectName && errors.projectName ? "is-invalid" : ""
										}`}
										maxLength={150}
										placeholder="Enter project name"
									/>
									{touched.projectName && errors.projectName && (
										<div className="invalid-feedback">{errors.projectName}</div>
									)}
								</div>

								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">
										Project Owner
									</label>
									<select
										name="projectOwner"
										value={values.projectOwner}
										onChange={handleChange}
										onBlur={handleBlur}
										className={`form-select create-form-control ${
											touched.projectOwner && errors.projectOwner ? "is-invalid" : ""
										}`}
									>
										<option value="">Select owner</option>
										{users.map((owner) => (
											<option
												key={owner.userId || owner.id}
												value={owner.userId || owner.id}
											>
												{owner.name}
											</option>
										))}
									</select>
									{touched.projectOwner && errors.projectOwner && (
										<div className="invalid-feedback">{errors.projectOwner}</div>
									)}
								</div>

								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">
										Start Date
									</label>
									<input
										name="startDate"
										type="date"
										value={values.startDate}
										onChange={handleChange}
										onBlur={handleBlur}
										className={`form-control create-form-control ${
											touched.startDate && errors.startDate ? "is-invalid" : ""
										}`}
									/>
									{touched.startDate && errors.startDate && (
										<div className="invalid-feedback">{errors.startDate}</div>
									)}
								</div>

								<div className="col-md-6 mb-3">
									<label className="form-label fw-semibold create-label">
										End Date
									</label>
									<input
										name="endDate"
										type="date"
										value={values.endDate}
										onChange={handleChange}
										onBlur={handleBlur}
										className={`form-control create-form-control ${
											touched.endDate && errors.endDate ? "is-invalid" : ""
										}`}
									/>
									{touched.endDate && errors.endDate && (
										<div className="invalid-feedback">{errors.endDate}</div>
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
									disabled={!isValid || loading}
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

export default CreateProject;
