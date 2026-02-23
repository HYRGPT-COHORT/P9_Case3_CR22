import axios from "axios";

const API_BASE_URL = "http://localhost:8000/issues/api/issues";

const api = axios.create({
	baseURL: API_BASE_URL,
	headers: {
		"Content-Type": "application/json",
	},
});

/**
 * Create a new issue
 * @param {Object} issueDto - The issue data to create
 * @returns {Promise<Object>} The created issue
 */
export const createIssue = async (issueDto) => {
	try {
		const response = await api.post("", issueDto);
		return response.data;
	} catch (error) {
		console.error("Error creating issue:", error);
		throw error;
	}
};

/**
 * Retrieve all issues
 * @returns {Promise<Array>} List of all issues
 */
export const getAllIssues = async () => {
	try {
		const response = await api.get("");
		return response.data;
	} catch (error) {
		console.error("Error fetching all issues:", error);
		throw error;
	}
};

/**
 * Retrieve a specific issue by ID
 * @param {number} id - The issue ID
 * @returns {Promise<Object>} The issue details
 */
export const getIssueById = async (id) => {
	try {
		const response = await api.get(`/${id}`);
		return response.data;
	} catch (error) {
		console.error(`Error fetching issue ${id}:`, error);
		throw error;
	}
};

/**
 * Update an existing issue
 * @param {number} id - The issue ID to update
 * @param {Object} issueDto - The updated issue data
 * @returns {Promise<Object>} The updated issue
 */
export const updateIssue = async (id, issueDto) => {
	try {
		const response = await api.put(`/${id}`, issueDto);
		return response.data;
	} catch (error) {
		console.error(`Error updating issue ${id}:`, error);
		throw error;
	}
};

/**
 * Retrieve all issues assigned to a user
 * @param {number} assigneeId - The user ID
 * @returns {Promise<Array>} List of assigned issues
 */
export const getIssuesByAssignee = async (assigneeId) => {
	try {
		const response = await api.get(`/assignee/${assigneeId}`);
		return response.data;
	} catch (error) {
		console.error(`Error fetching issues for assignee ${assigneeId}:`, error);
		throw error;
	}
};

/**
 * Retrieve all issues in a project
 * @param {number} projectId - The project ID
 * @returns {Promise<Array>} List of project issues
 */
export const getIssuesByProject = async (projectId) => {
	try {
		const response = await api.get(`/project/${projectId}`);
		return response.data;
	} catch (error) {
		console.error(`Error fetching issues for project ${projectId}:`, error);
		throw error;
	}
};

/**
 * Retrieve all issues created by a user
 * @param {number} ownerId - The user ID
 * @returns {Promise<Array>} List of created issues
 */
export const getIssuesByOwner = async (ownerId) => {
	try {
		const response = await api.get(`/owner/${ownerId}`);
		return response.data;
	} catch (error) {
		console.error(`Error fetching issues for owner ${ownerId}:`, error);
		throw error;
	}
};
