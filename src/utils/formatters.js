// Utility functions for formatting data

/**
 * Format a date string or Date object to a readable format
 * @param {string|Date} date - The date to format
 * @returns {string} Formatted date string (e.g., "Jan 15, 2026")
 */
export const formatDate = (date) => {
  if (!date) return "";
  
  try {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    
    if (isNaN(dateObj.getTime())) return "";
    
    return dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

/**
 * Get Bootstrap color class based on priority level
 * @param {string} priority - Priority level (e.g., "High", "Medium", "Low")
 * @returns {string} Bootstrap color class (e.g., "danger", "warning", "info")
 */
export const getPriorityColor = (priority) => {
  if (!priority) return "secondary";
  
  const priorityLower = priority.toLowerCase();
  
  switch (priorityLower) {
    case "high":
    case "critical":
      return "danger";
    case "medium":
      return "warning";
    case "low":
      return "info";
    default:
      return "secondary";
  }
};

/**
 * Truncate a string to a specified length
 * @param {string} str - The string to truncate
 * @param {number} maxLength - Maximum length before truncation
 * @returns {string} Truncated string with ellipsis
 */
export const truncateString = (str, maxLength = 50) => {
  if (!str) return "";
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength) + "...";
};

/**
 * Capitalize the first letter of a string
 * @param {string} str - The string to capitalize
 * @returns {string} Capitalized string
 */
export const capitalizeFirstLetter = (str) => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Format user role for display
 * @param {string} role - User role
 * @returns {string} Formatted role
 */
export const formatRole = (role) => {
  if (!role) return "";
  return role.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
};
