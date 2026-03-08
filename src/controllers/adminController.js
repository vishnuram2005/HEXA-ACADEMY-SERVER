/**
 * Controller — Admin.
 * Handles admin-only analytics and management.
 */

const createAdminController = (adminService) => ({
    async getDashboardStats(req, res, next) {
        try {
            const data = await adminService.getDashboardData();
            res.json({ success: true, data });
        } catch (error) {
            next(error);
        }
    },

    async deleteUser(req, res, next) {
        try {
            const userId = parseInt(req.params.userId, 10);
            if (isNaN(userId)) {
                return res.status(400).json({ success: false, message: "Invalid user ID." });
            }
            if (userId === req.user.id) {
                return res.status(400).json({ success: false, message: "You cannot delete yourself." });
            }
            await adminService.deleteUser(userId);
            res.json({ success: true, message: "User deleted successfully." });
        } catch (error) {
            next(error);
        }
    },
});

module.exports = createAdminController;
