import { Priority, Status, IssueType } from "../constants/issue.js";

// Re-export for backward compatibility
export { Priority, Status, IssueType } from "../constants/issue.js";

class Issue {
	constructor({
		id,
		assignee,
		createdOn,
		lastUpdated,
		project,
		description,
		summary,
		priority,
		status,
		createdBy,
		sprint,
		storyPoint,
		tags,
		type,
	}) {
		this.id = id;
		this.assignee = assignee;
		this.createdOn = createdOn;
		this.lastUpdated = lastUpdated;
		this.project = project;
		this.description = description;
		this.summary = summary;
		this.priority = priority;
		this.status = status;
		this.createdBy = createdBy;
		this.sprint = sprint;
		this.storyPoint = storyPoint;
		this.tags = tags;
		this.type = type;
	}

	static fromResponse(data) {
		return new Issue({
			id: data.id,
			assignee: data.assignee,
			createdOn: data.createdOn,
			lastUpdated: data.lastUpdated,
			project: data.project,
			description: data.description,
			summary: data.summary,
			priority: data.priority,
			status: data.status,
			createdBy: data.createdBy,
			sprint: data.sprint,
			storyPoint: data.storyPoint,
			tags: data.tags,
			type: data.type,
		});
	}

	static fromForm(values) {
		return new Issue({
			assignee: values.assignee,
			project: values.project,
			description: values.description,
			summary: values.summary,
			priority: values.priority,
			status: values.status || Status.TODO,
			createdBy: values.createdBy,
			sprint: values.sprint || "",
			storyPoint: values.storyPoint || 0,
			tags: values.tags || "",
			type: values.type,
		});
	}

	toPayload() {
		return {
			assignee: this.assignee,
			project: this.project,
			description: this.description,
			summary: this.summary,
			priority: this.priority,
			status: this.status,
			createdBy: this.createdBy,
			sprint: this.sprint,
			storyPoint: this.storyPoint,
			tags: this.tags,
			type: this.type,
		};
	}
}

export default Issue;
