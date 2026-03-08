/**
 * Input validators — password strength, email format, etc.
 */

/**
 * Validate password strength.
 * Requires: 8+ chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char.
 * @param {string} password
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validatePassword(password) {
    const errors = [];
    if (!password || password.length < 8) {
        errors.push('Password must be at least 8 characters long');
    }
    if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }
    if (!/[0-9]/.test(password)) {
        errors.push('Password must contain at least one digit');
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        errors.push('Password must contain at least one special character');
    }
    return { valid: errors.length === 0, errors };
}

/**
 * Validate email format.
 * @param {string} email
 * @returns {boolean}
 */
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate required fields are present and non-empty.
 * @param {object} data
 * @param {string[]} fields
 * @returns {{ valid: boolean, missing: string[] }}
 */
function validateRequired(data, fields) {
    const missing = fields.filter(
        (f) => data[f] === undefined || data[f] === null || data[f] === ''
    );
    return { valid: missing.length === 0, missing };
}

module.exports = { validatePassword, validateEmail, validateRequired };
