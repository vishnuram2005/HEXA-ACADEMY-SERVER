/**
 * Controller — Auth.
 * Handles login/register via Firebase token and user profile retrieval.
 */

const AppError = require('../utils/AppError');

const createAuthController = (authService) => ({
    /**
     * POST /api/auth/login
     * After Firebase client auth, send the token to register/retrieve the user.
     */
    async login(req, res, next) {
        try {
            const { user, isNewUser } = await authService.loginOrRegister(req.firebaseUser, req.body);

            // Attach user to request for downstream middleware
            req.user = user;

            res.status(isNewUser ? 201 : 200).json({
                success: true,
                message: isNewUser ? 'Account created successfully' : 'Login successful',
                data: { user },
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * GET /api/auth/profile
     * Get current user's profile.
     */
    async getProfile(req, res, next) {
        try {
            const user = await authService.getProfile(req.firebaseUser.uid);
            res.json({ success: true, data: { user } });
        } catch (error) {
            next(error);
        }
    },

    /**
     * PATCH /api/auth/role/:userId
     * Update a user's role (Admin only).
     */
    async updateRole(req, res, next) {
        try {
            const { role } = req.body;
            const userId = parseInt(req.params.userId);
            const user = await authService.updateUserRole(userId, role);
            res.json({ success: true, data: { user } });
        } catch (error) {
            next(error);
        }
    },

    /**
     * POST /api/auth/otp/send
     * Generate and send an OTP to the provided email.
     */
    async sendOtp(req, res, next) {
        try {
            const { email } = req.body;
            if (!email) throw new AppError('Email is required', 400);

            await authService.generateAndSendOtp(email);
            res.json({ success: true, message: 'OTP sent successfully' });
        } catch (error) {
            next(error);
        }
    },

    /**
     * POST /api/auth/otp/verify
     * Verify the provided OTP.
     */
    async verifyOtp(req, res, next) {
        try {
            const { email, code } = req.body;
            if (!email || !code) throw new AppError('Email and code are required', 400);

            await authService.verifyOtp(email, code);
            res.json({ success: true, message: 'Email verified successfully' });
        } catch (error) {
            next(error);
        }
    },
});

module.exports = createAuthController;
