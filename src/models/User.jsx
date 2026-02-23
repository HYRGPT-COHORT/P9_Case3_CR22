class User {
	constructor({ name, email, password, role, profileUrl }) {
		this.name = name;
		this.email = email;
		this.password = password;
		this.role = role;
		this.profileUrl = profileUrl;
	}

	static fromForm(values) {
		return new User({
			name: values.name.trim(),
			email: values.email.trim(),
			password: values.password,
			role: values.role,
			profileUrl: values.profileUrl.trim(),
		});
	}

	toCreatePayload() {
		return {
			name: this.name,
			email: this.email,
			password: this.password,
			role: this.role,
			profile_url: this.profileUrl,
		};
	}
}

export default User;
