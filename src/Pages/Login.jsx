import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/userService";
import { useAuth } from "../context/AuthContext";
import { ROLE_OPTIONS } from "../constants/roles";
import { isValidEmail, isValidPasswordLength, isEmpty } from "../utils/validation";
import "./Login.css";

const initialValues = {
	email: "",
	password: "",
	role: "",
};

const Login = () => {
	const [values, setValues] = useState(initialValues);
	const [touched, setTouched] = useState({});
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [apiError, setApiError] = useState("");
	const navigate = useNavigate();
	const { login } = useAuth();

	const errors = useMemo(() => {
		const nextErrors = {};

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
			email: true,
			password: true,
			role: true,
		});

		if (!isFormValid) {
			return;
		}

		const payload = {
			email: values.email.trim(),
			password: values.password,
			role: values.role,
		};

		setIsSubmitting(true);
		setApiError("");
		loginUser(payload)
			.then((response) => {
				login(response);
				const selectedRole = (values.role || "").toLowerCase();
				if (selectedRole === "assignee") {
					navigate("/assignee-dashboard");
					return;
				}
				navigate("/project-dashboard");
			})
			.catch((error) => {
				setApiError(error.message || "Login failed");
			})
			.finally(() => {
				setIsSubmitting(false);
			});
	};

	return (
		<div className="login-page">
			<div className="login-container">
				<div className="login-card">
					<div className="login-header">
						<h5 className="login-title">Issue Tracking System</h5>
						<p className="login-subtitle">Login to your account</p>
					</div>
					
					<form onSubmit={handleSubmit} noValidate>
						{apiError && (
							<div className="login-api-error">{apiError}</div>
						)}
						
						<div className="mb-3">
							<label className="login-form-label" htmlFor="email">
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
								className={`form-control login-form-control ${
									touched.email && errors.email ? "is-invalid" : ""
								}`}
							/>
							{touched.email && errors.email && (
								<div className="login-error-text">{errors.email}</div>
							)}
						</div>

						<div className="mb-3">
							<label className="login-form-label" htmlFor="password">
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
								className={`form-control login-form-control ${
									touched.password && errors.password ? "is-invalid" : ""
								}`}
							/>
							{touched.password && errors.password && (
								<div className="login-error-text">{errors.password}</div>
							)}
						</div>

						<div className="mb-3">
							<label className="login-form-label" htmlFor="role">
								Role
							</label>
							<select
								id="role"
								name="role"
								value={values.role}
								onChange={handleChange}
								onBlur={handleBlur}
								required
								className={`form-select login-form-select ${
									touched.role && errors.role ? "is-invalid" : ""
								}`}
							>
								<option value="">Select a role</option>
								{ROLE_OPTIONS.map((role) => (
									<option key={role} value={role}>
										{role}
									</option>
								))}
							</select>
							{touched.role && errors.role && (
								<div className="login-error-text">{errors.role}</div>
							)}
						</div>

						<button
							type="submit"
							className="btn login-submit-btn"
							disabled={!isFormValid || isSubmitting}
						>
							{isSubmitting ? (
								<span className="login-spinner" />
							) : (
								"Login"
							)}
						</button>
					</form>

					<div className="login-footer">
						<p className="login-footer-text">Don't have an account?</p>
						<Link to="/signup" className="login-link">
							Create Account
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Login;



