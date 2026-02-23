// Validation regex patterns
export const REGEX_PATTERNS = {
	// Email pattern (already in validation.js, keeping for reference)
	EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
	
	// Names and strings - only letters, numbers, spaces and - / | .
	NAME_PROJECT_SUMMARY: /^[A-Za-z0-9\s\-/|.]+$/,
	
	// Password - at least 8 characters
	PASSWORD: /.{8,}/,
};

export const VALIDATION_MESSAGES = {
	REQUIRED: "This field is required.",
	INVALID_EMAIL: "Please enter a valid email address.",
	INVALID_PASSWORD: "Password must be at least 8 characters.",
	INVALID_NAME: "Only letters, numbers, spaces and - / | . are allowed.",
	INVALID_PHONE: "Please enter a valid phone number.",
	DATE_INVALID: "End date cannot be earlier than start date.",
	MIN_LENGTH: (length) => `Must be at least ${length} characters.`,
	MAX_LENGTH: (length) => `Must be at most ${length} characters.`,
	RANGE_LENGTH: (min, max) => `Must be between ${min} and ${max} characters.`,
};

export default {
	REGEX_PATTERNS,
	VALIDATION_MESSAGES,
};
