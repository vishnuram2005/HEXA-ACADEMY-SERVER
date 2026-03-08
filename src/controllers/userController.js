/**
 * Controller — User.
 * Handles user profile, leaderboard, and progress endpoints.
 */

const createUserController = (userService) => ({
    async getProfile(req, res, next) {
        try {
            const userId = parseInt(req.params.id);
            const user = await userService.getProfile(userId);
            res.json({ success: true, data: { user } });
        } catch (error) {
            next(error);
        }
    },

    async updateProfile(req, res, next) {
        try {
            const user = await userService.updateProfile(req.user.id, req.body);
            res.json({ success: true, data: { user } });
        } catch (error) {
            next(error);
        }
    },

    async getLeaderboard(req, res, next) {
        try {
            const limit = parseInt(req.query.limit) || 10;
            const leaderboard = await userService.getLeaderboard(limit);
            res.json({ success: true, data: { leaderboard } });
        } catch (error) {
            next(error);
        }
    },

    async getAllUsers(req, res, next) {
        try {
            const users = await userService.getAllUsers();
            res.json({ success: true, data: { users } });
        } catch (error) {
            next(error);
        }
    },

    async getAchievements(req, res, next) {
        try {
            const achievements = await userService.getAchievements(req.user.id);
            res.json({ success: true, data: { achievements } });
        } catch (error) {
            next(error);
        }
    },

    async getProgress(req, res, next) {
        try {
            const userId = parseInt(req.params.id);
            const progress = await userService.getStudentProgress(userId);
            res.json({ success: true, data: progress });
        } catch (error) {
            next(error);
        }
    },

    async getAnalytics(req, res, next) {
        try {
            const analytics = await userService.getAnalytics(req.user.id);
            res.json({ success: true, data: analytics });
        } catch (error) {
            next(error);
        }
    },

    async getProfileStats(req, res, next) {
        try {
            const stats = await userService.getProfileStats(req.user.id);
            res.json({ success: true, data: stats });
        } catch (error) {
            next(error);
        }
    },
});

module.exports = createUserController;
