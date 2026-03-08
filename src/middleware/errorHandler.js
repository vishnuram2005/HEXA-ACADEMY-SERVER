/**
 * Centralized error handling middleware.
 * Catches all errors thrown in controllers/services/repositories
 * and returns a consistent JSON response.
 */

const errorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    if (process.env.NODE_ENV === 'development') {
        return res.status(err.statusCode).json({
            success: false,
            status: err.status,
            message: err.message,
            error: err,
            stack: err.stack,
        });
    }

    // Production: hide internal error details
    if (err.isOperational) {
        return res.status(err.statusCode).json({
            success: false,
            status: err.status,
            message: err.message,
        });
    }

    // Programming or unknown errors: don't leak details
    console.error('ERROR 💥', err);
    return res.status(500).json({
        success: false,
        status: 'error',
        message: 'Something went wrong',
    });
};

module.exports = errorHandler;
