/**
 * DAL — Progress Repository.
 * Handles Prisma operations for Progress tracking.
 */

class ProgressRepository {
    constructor(prisma) {
        this.prisma = prisma;
    }

    async upsert(userId, moduleId, data) {
        return this.prisma.progress.upsert({
            where: {
                userId_moduleId: { userId, moduleId },
            },
            update: {
                score: data.score,
                completed: data.completed,
                xpEarned: data.xpEarned,
            },
            create: {
                userId,
                moduleId,
                score: data.score,
                completed: data.completed || false,
                xpEarned: data.xpEarned || 0,
            },
        });
    }

    async findByUserAndModule(userId, moduleId) {
        return this.prisma.progress.findUnique({
            where: { userId_moduleId: { userId, moduleId } },
        });
    }

    async deleteByModule(moduleId) {
        return this.prisma.progress.deleteMany({ where: { moduleId } });
    }

    async findUserProgress(userId) {
        return this.prisma.progress.findMany({
            where: { userId },
            include: {
                module: {
                    include: { course: { select: { id: true, title: true } } },
                },
            },
            orderBy: { updatedAt: 'desc' },
        });
    }

    async getUserCourseProgress(userId, courseId) {
        return this.prisma.progress.findMany({
            where: {
                userId,
                module: { courseId },
            },
            include: { module: true },
        });
    }

    async getCompletedCount(userId) {
        return this.prisma.progress.count({
            where: { userId, completed: true },
        });
    }

    async getCompletedCountByType(userId, type) {
        return this.prisma.progress.count({
            where: {
                userId,
                completed: true,
                module: { type },
            },
        });
    }

    async getUserCompletedModuleIds(userId, courseId) {
        const records = await this.prisma.progress.findMany({
            where: {
                userId,
                completed: true,
                module: { courseId },
            },
            select: { moduleId: true },
        });
        return records.map(r => r.moduleId);
    }
    /**
     * Returns XP earned per day for the last 7 days.
     * @returns {Promise<{date: string, xp: number}[]>}
     */
    async getWeeklyXPHistory(userId) {
        const days = [];
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        for (let i = 6; i >= 0; i--) {
            const start = new Date();
            start.setDate(start.getDate() - i);
            start.setHours(0, 0, 0, 0);
            const end = new Date(start);
            end.setHours(23, 59, 59, 999);

            const records = await this.prisma.progress.findMany({
                where: { userId, completed: true, updatedAt: { gte: start, lte: end } },
                select: { xpEarned: true },
            });
            const xp = records.reduce((sum, r) => sum + (r.xpEarned || 0), 0);
            days.push({ date: dayNames[start.getDay()], xp });
        }
        return days;
    }

    /**
     * Returns last N quiz completions with score for bar chart.
     * @returns {Promise<{name: string, score: number}[]>}
     */
    async getQuizScores(userId, limit = 8) {
        const records = await this.prisma.progress.findMany({
            where: { userId, completed: true, module: { type: 'QUIZ' }, score: { not: null } },
            include: { module: { select: { title: true } } },
            orderBy: { updatedAt: 'asc' },
            take: limit,
        });
        return records.map((r, i) => ({
            name: r.module.title.length > 12 ? `Quiz ${i + 1}` : r.module.title,
            score: r.score || 0,
        }));
    }

    /**
     * Returns per-subject score average for radar chart skill mastery.
     * @returns {Promise<{subject: string, score: number}[]>}
     */
    async getSubjectMastery(userId) {
        const records = await this.prisma.progress.findMany({
            where: { userId, completed: true, score: { not: null } },
            include: { module: { include: { course: { select: { subject: true } } } } },
        });
        const subjectMap = {};
        for (const r of records) {
            const subject = r.module?.course?.subject;
            if (!subject) continue;
            if (!subjectMap[subject]) subjectMap[subject] = { total: 0, count: 0 };
            subjectMap[subject].total += r.score || 0;
            subjectMap[subject].count += 1;
        }
        return Object.entries(subjectMap).map(([subject, { total, count }]) => ({
            subject,
            score: Math.round(total / count),
        }));
    }

    /**
     * Returns per-enrolled-course completion % for pie chart.
     * @returns {Promise<{name: string, value: number}[]>}
     */
    async getCourseCompletionStats(userId) {
        // Get all enrolled courses with total module count
        const enrollments = await this.prisma.enrollment.findMany({
            where: { userId },
            include: {
                course: {
                    select: { id: true, title: true, _count: { select: { modules: true } } },
                },
            },
        });
        const result = [];
        for (const e of enrollments) {
            const totalMods = e.course._count.modules;
            if (totalMods === 0) continue;
            const completedMods = await this.prisma.progress.count({
                where: { userId, completed: true, module: { courseId: e.courseId } },
            });
            result.push({
                name: e.course.title.length > 16 ? e.course.title.slice(0, 16) + '…' : e.course.title,
                value: Math.round((completedMods / totalMods) * 100),
                completedMods,
                totalMods,
            });
        }
        return result;
    }

    /**
     * Counts consecutive days (ending today) where the user completed at least 1 module.
     * @returns {Promise<number>}
     */
    async getStreakDays(userId) {
        let streak = 0;
        for (let i = 0; i <= 365; i++) {
            const start = new Date();
            start.setDate(start.getDate() - i);
            start.setHours(0, 0, 0, 0);
            const end = new Date(start);
            end.setHours(23, 59, 59, 999);
            const count = await this.prisma.progress.count({
                where: { userId, completed: true, updatedAt: { gte: start, lte: end } },
            });
            if (count > 0) streak++;
            else if (i > 0) break; // gap found — stop
        }
        return streak;
    }

    /**
     * Total number of quiz modules completed by user.
     * @returns {Promise<number>}
     */
    async getQuizCount(userId) {
        return this.prisma.progress.count({
            where: { userId, completed: true, module: { type: 'QUIZ' } },
        });
    }

    /**
     * Per-course module completion for enrolled courses (used for CourseCard progress bar).
     * @returns {Promise<{courseId: number, completedMods: number, totalMods: number}[]>}
     */
    async getCourseProgressSummary(userId) {
        const enrollments = await this.prisma.enrollment.findMany({
            where: { userId },
            include: {
                course: { select: { id: true, _count: { select: { modules: true } } } },
            },
        });
        const result = [];
        for (const e of enrollments) {
            const totalMods = e.course._count.modules;
            const completedMods = await this.prisma.progress.count({
                where: { userId, completed: true, module: { courseId: e.courseId } },
            });
            result.push({ courseId: e.courseId, completedMods, totalMods });
        }
        return result;
    }
}

module.exports = ProgressRepository;
