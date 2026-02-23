import axios from "axios";

const API_BASE_URL = "http://localhost:8000/users/api/users";

const api = axios.create({
	baseURL: API_BASE_URL,
	headers: {
		"Content-Type": "application/json",
	},
});

/**
 * Create a new user
 * @param {Object} userData - The user data to create
 * @returns {Promise<Object>} The created user
 */
export const createUser = async (userData) => {
	try {
		const response = await api.post("", userData);
		return response.data;
	} catch (error) {
		console.error("Error creating user:", error);
		throw error;
	}
};

/**
 * Login a user
 * @param {Object} loginData - The user login credentials
 * @returns {Promise<Object>} The logged in user
 */
export const loginUser = async (loginData) => {
	try {
		const response = await api.post("/login", loginData);
		return response.data;
	} catch (error) {
		console.error("Error logging in user:", error);
		throw error;
	}
};

/**
 * Retrieve all users
 * @returns {Promise<Array>} List of all users
 */
export const getAllUsers = async () => {
	try {
		const response = await api.get("");
		return response.data;
	} catch (error) {
		console.error("Error fetching all users:", error);
		throw error;
	}
};

/**
 * Retrieve a specific user by ID
 * @param {number} userId - The user ID
 * @returns {Promise<Object>} The user details
 */
export const getUserById = async (userId) => {
	try {
		const response = await api.get(`/${userId}`);
		return response.data;
	} catch (error) {
		console.error(`Error fetching user ${userId}:`, error);
		throw error;
	}
};

/**
 * Retrieve all issues assigned to a user
 * @param {number} userId - The user ID
 * @returns {Promise<Array>} List of assigned issues
 */
export const getIssuesByUserId = async (userId) => {
	try {
		const response = await api.get(`/${userId}/issues`);
		return response.data;
	} catch (error) {
		console.error(`Error fetching issues for user ${userId}:`, error);
		throw error;
	}
};

/**
 * Retrieve all issues assigned to a user by username
 * @param {string} username - The username
 * @returns {Promise<Array>} List of assigned issues
 */
export const getIssuesByUsername = async (username) => {
	try {
		const response = await api.get(`/${username}/issues`);
		return response.data;
	} catch (error) {
		console.error(`Error fetching issues for user ${username}:`, error);
		throw error;
	}
};
