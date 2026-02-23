// Validation utility functions

/**
 * Email validation regex pattern
 */
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid email
 */
export const isValidEmail = (email) => {
  if (!email) return false;
  return EMAIL_REGEX.test(email);
};

/**
 * Validate password length
 * @param {string} password - Password to validate
 * @param {number} minLength - Minimum length (default: 6)
 * @param {number} maxLength - Maximum length (default: 30)
 * @returns {boolean} True if valid length
 */
export const isValidPasswordLength = (password, minLength = 6, maxLength = 30) => {
  if (!password) return false;
  return password.length >= minLength && password.length <= maxLength;
};

/**
 * Check if a value is empty (null, undefined, empty string, or whitespace)
 * @param {any} value - Value to check
 * @returns {boolean} True if empty
 */
export const isEmpty = (value) => {
  if (value == null) return true;
  if (typeof value === "string") return value.trim() === "";
  return false;
};
