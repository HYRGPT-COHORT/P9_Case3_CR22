import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUser } from "../services/userService";
import User from "../models/User";
import { ROLE_OPTIONS } from "../constants/roles";
import { isValidEmail, isValidPasswordLength, isEmpty } from "../utils/validation";
import "./SignUp.css";

const initialValues = {
	name: "",
	email: "",
	password: "",
	profileUrl: "",
	role: "",
};

const SignUp = () => {
	const [values, setValues] = useState(initialValues);
	const [touched, setTouched] = useState({});
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [apiError, setApiError] = useState("");
	const [apiSuccess, setApiSuccess] = useState("");
	const navigate = useNavigate();

	const errors = useMemo(() => {
		const nextErrors = {};

		if (isEmpty(values.name)) {
			nextErrors.name = "Name is required.";
		} else if (values.name.trim().length < 2 || values.name.trim().length > 50) {
			nextErrors.name = "Name must be 2-50 characters.";
		}

		if (isEmpty(values.email)) {
			nextErrors.email = "Email is required.";
		} else if (!isValidEmail(values.email)) {
			nextErrors.email = "Email is invalid.";
		}

		if (isEmpty(values.password)) {
			nextErrors.password = "Password is required.";
		} else if (!isValidPasswordLength(values.password)) {
			nextErrors.password = "Password must be 6-30 characters.";
		}

		if (isEmpty(values.profileUrl)) {
			nextErrors.profileUrl = "Profile image URL is required.";
		} else if (!/^https?:\/\//i.test(values.profileUrl.trim())) {
			nextErrors.profileUrl = "Profile URL must start with http:// or https://";
		}

		if (!values.role) {
			nextErrors.role = "Role is required.";
		} else if (!ROLE_OPTIONS.includes(values.role)) {
			nextErrors.role = "Role must be Project Owner or Assignee.";
		}

		return nextErrors;
	}, [values]);

	const isFormValid = Object.keys(errors).length === 0;

	const handleChange = (event) => {
		const { name, value } = event.target;
		setValues((prev) => ({ ...prev, [name]: value }));
	};

	const handleBlur = (event) => {
		const { name } = event.target;
		setTouched((prev) => ({ ...prev, [name]: true }));
	};

	const handleSubmit = (event) => {
		event.preventDefault();
		setTouched({
			name: true,
			email: true,
			password: true,
			profileUrl: true,
			role: true,
		});

		if (!isFormValid) {
			return;
		}

		const payload = User.fromForm(values).toCreatePayload();

		setIsSubmitting(true);
		setApiError("");
		setApiSuccess("");
		createUser(payload)
			.then(() => {
				setApiSuccess("Account created. Please login.");
				setTimeout(() => navigate("/login"), 800);
			})
			.catch((error) => {
				setApiError(error.message || "Signup failed");
			})
			.finally(() => {
				setIsSubmitting(false);
			});
	};

	return (
		<div className="signup-page">
			<div className="signup-container">
				<div className="card border-0 signup-card">
					<div className="signup-header">
						Issue Tracking System
					</div>
					<div className="card-body signup-body">
						<h5 className="signup-title">Signup</h5>
						<form onSubmit={handleSubmit} noValidate>
							{apiError && (
								<div className="alert alert-danger signup-api-error">{apiError}</div>
							)}
							{apiSuccess && (
								<div className="alert alert-success signup-api-success">{apiSuccess}</div>
							)}
							
							<div className="mb-3">
								<label className="form-label signup-form-label" htmlFor="name">
									Name
								</label>
								<input
									id="name"
									name="name"
									type="text"
									placeholder="Enter name"
									value={values.name}
									onChange={handleChange}
									onBlur={handleBlur}
									required
									className={`form-control signup-form-control ${
										touched.name && errors.name ? "is-invalid" : ""
									}`}
								/>
								{touched.name && errors.name && (
									<div className="signup-error-text">{errors.name}</div>
								)}
							</div>

							<div className="mb-3">
								<label className="form-label signup-form-label" htmlFor="email">
									Email address
								</label>
								<input
									id="email"
									name="email"
									type="email"
									placeholder="Enter email"
									value={values.email}
									onChange={handleChange}
									onBlur={handleBlur}
									required
									className={`form-control signup-form-control ${
										touched.email && errors.email ? "is-invalid" : ""
									}`}
								/>
								{touched.email && errors.email && (
									<div className="signup-error-text">{errors.email}</div>
								)}
							</div>

							<div className="mb-3">
								<label className="form-label signup-form-label" htmlFor="password">
									Password
								</label>
								<input
									id="password"
									name="password"
									type="password"
									placeholder="Password"
									value={values.password}
									onChange={handleChange}
									onBlur={handleBlur}
									required
									className={`form-control signup-form-control ${
										touched.password && errors.password ? "is-invalid" : ""
									}`}
								/>
								{touched.password && errors.password && (
									<div className="signup-error-text">{errors.password}</div>
								)}
							</div>

							<div className="mb-3">
								<label className="form-label signup-form-label" htmlFor="profileUrl">
									Profile
								</label>
								<input
									id="profileUrl"
									name="profileUrl"
									type="url"
									placeholder="Provide profile image url"
									value={values.profileUrl}
									onChange={handleChange}
									onBlur={handleBlur}
									required
									className={`form-control signup-form-control ${
										touched.profileUrl && errors.profileUrl ? "is-invalid" : ""
									}`}
								/>
								{touched.profileUrl && errors.profileUrl && (
									<div className="signup-error-text">
										{errors.profileUrl}
									</div>
								)}
							</div>

							<div className="mb-3">
								<label className="form-label signup-form-label" htmlFor="role">
									Role
								</label>
								<select
									id="role"
									name="role"
									value={values.role}
									onChange={handleChange}
									onBlur={handleBlur}
									required
									className={`form-select signup-form-select ${
										touched.role && errors.role ? "is-invalid" : ""
									}`}
								>
									<option value="">Select your role</option>
									{ROLE_OPTIONS.map((role) => (
										<option key={role} value={role}>
											{role}
										</option>
									))}
								</select>
								{touched.role && errors.role && (
									<div className="signup-error-text">{errors.role}</div>
								)}
							</div>

							<button
								type="submit"
								disabled={!isFormValid || isSubmitting}
								className="btn signup-submit-btn"
							>
								{isSubmitting ? "Creating account..." : "Signup"}
							</button>
						</form>
						<p className="signup-footer-text">
							Already have an account? <Link to="/login" className="signup-link">Login</Link>
						</p>
					</div>
				</div>
			</div>
		</div>
	);
};

export default SignUp;
