/**
 * Role-Based Access Control (RBAC) middleware.
 * Checks if the authenticated user's role is in the allowed list.
 * Must be used AFTER the auth middleware (requires req.user).
 */

const AppError = require('../utils/AppError');

/**
 * Returns middleware that restricts access to the specified roles.
 * @param  {...string} roles - Allowed roles, e.g. 'TEACHER', 'ADMIN'
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(new AppError('Authentication required', 401));
        }

        if (!roles.includes(req.user.role)) {
            return next(
                new AppError('You do not have permission to perform this action', 403)
            );
        }

        next();
    };
};

module.exports = authorize;
