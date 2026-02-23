import axios from "axios";

const API_BASE_URL = "http://localhost:8000/project/api/projects";

const api = axios.create({
	baseURL: API_BASE_URL,
	headers: {
		"Content-Type": "application/json",
	},
});

/**
 * Create a new project
 * @param {Object} request - The project creation data
 * @returns {Promise<Object>} The created project
 */
export const createProject = async (request) => {
	try {
		const response = await api.post("", request);
		return response.data;
	} catch (error) {
		console.error("Error creating project:", error);
		throw error;
	}
};

/**
 * Retrieve all projects
 * @returns {Promise<Array>} List of all projects
 */
export const getAllProjects = async () => {
	try {
		const response = await api.get("");
		return response.data;
	} catch (error) {
		console.error("Error fetching all projects:", error);
		throw error;
	}
};

/**
 * Retrieve a specific project by ID
 * @param {number} projectId - The project ID
 * @returns {Promise<Object>} The project details
 */
export const getProjectById = async (projectId) => {
	try {
		const response = await api.get(`/${projectId}`);
		return response.data;
	} catch (error) {
		console.error(`Error fetching project ${projectId}:`, error);
		throw error;
	}
};

/**
 * Update an existing project
 * @param {number} projectId - The project ID to update
 * @param {Object} request - The updated project data
 * @returns {Promise<Object>} The updated project
 */
export const updateProject = async (projectId, request) => {
	try {
		const response = await api.put(`/${projectId}`, request);
		return response.data;
	} catch (error) {
		console.error(`Error updating project ${projectId}:`, error);
		throw error;
	}
};

/**
 * Delete a specific project
 * @param {number} projectId - The project ID to delete
 * @returns {Promise<void>}
 */
export const deleteProject = async (projectId) => {
	try {
		await api.delete(`/${projectId}`);
		return;
	} catch (error) {
		console.error(`Error deleting project ${projectId}:`, error);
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
		const response = await api.get(`/${projectId}/issues`);
		return response.data;
	} catch (error) {
		console.error(`Error fetching issues for project ${projectId}:`, error);
		throw error;
	}
};

/**
 * Retrieve issues by project name
 * @param {string} projectName - The project name
 * @returns {Promise<Array>} List of issues
 */
export const getIssuesByProjectName = async (projectName) => {
	try {
		const response = await api.get(`/projectName/${projectName}/issues`);
		return response.data;
	} catch (error) {
		console.error(
			`Error fetching issues for project ${projectName}:`,
			error
		);
		throw error;
	}
};

/**
 * Retrieve all projects owned by a user
 * @param {number} ownerId - The user ID
 * @returns {Promise<Array>} List of owned projects
 */
export const getProjectsByOwner = async (ownerId) => {
	try {
		const response = await api.get(`/owner/${ownerId}`);
		return response.data;
	} catch (error) {
		console.error(`Error fetching projects for owner ${ownerId}:`, error);
		throw error;
	}
};
