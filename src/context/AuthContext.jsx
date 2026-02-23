/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
};

export const AuthProvider = ({ children }) => {
	const [user, setUser] = useState(() => {
		return JSON.parse(localStorage.getItem("user") || "null");
	});

	const login = (nextUser) => {
		setUser(nextUser);
		localStorage.setItem("user", JSON.stringify(nextUser));
	};

	const logout = () => {
		setUser(null);
		localStorage.removeItem("user");
	};

	const value = useMemo(
		() => ({
			user,
			login,
			logout,
			setUser,
		}),
		[user]
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;

