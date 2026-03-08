/**
 * BLL — Admin Service.
 * Orchestrates admin-level data aggregation.
 */

class AdminService {
    constructor(adminRepository) {
        this.adminRepository = adminRepository;
    }

    /**
     * Returns all data needed for the admin dashboard.
     */
    async getDashboardData() {
        const [stats, distribution, performance, users, insights] = await Promise.all([
            this.adminRepository.getGlobalStats(),
            this.adminRepository.getUserDistribution(),
            this.adminRepository.getSubjectPerformance(),
            this.adminRepository.getAllUsersDetailed(),
            this.adminRepository.getPlatformInsights(),
        ]);

        return {
            stats,
            userDistribution: distribution,
            subjectPerformance: performance,
            users,
            insights,
        };
    }

    /**
     * Delete a user permanently.
     */
    async deleteUser(userId) {
        return this.adminRepository.deleteUser(userId);
    }
}

module.exports = AdminService;
