// Issue model constants
export const Priority = {
	LOW: "LOW",
	MEDIUM: "MEDIUM",
	HIGH: "HIGH",
	CRITICAL: "CRITICAL",
};

export const Status = {
	TODO: "TODO",
	DEVELOPMENT: "DEVELOPMENT",
	TESTING: "TESTING",
	COMPLETED: "COMPLETED",
};

export const IssueType = {
	BUG: "BUG",
	FEATURE: "FEATURE",
	TASK: "TASK",
	STORY: "STORY",
	EPIC: "EPIC",
};

// Status color mapping for UI display
export const STATUS_COLOR_MAP = {
	[Status.TODO]: "#DA291C",
	[Status.DEVELOPMENT]: "#FFD100",
	[Status.TESTING]: "#00A9E0",
	[Status.COMPLETED]: "#43B02A",
};

export default {
	Priority,
	Status,
	IssueType,
	STATUS_COLOR_MAP,
};
