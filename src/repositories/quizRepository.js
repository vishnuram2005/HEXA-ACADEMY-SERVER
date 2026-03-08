/**
 * DAL — Quiz Repository.
 * Handles Prisma operations specific to quiz modules and achievements.
 */

class QuizRepository {
    constructor(prisma) {
        this.prisma = prisma;
    }

    async findQuizModule(moduleId) {
        return this.prisma.module.findFirst({
            where: { id: moduleId, type: 'QUIZ' },
        });
    }

    async findAllAchievements() {
        return this.prisma.achievement.findMany();
    }

    async findUserAchievements(userId) {
        return this.prisma.userAchievement.findMany({
            where: { userId },
            include: { achievement: true },
        });
    }

    async unlockAchievement(userId, achievementId) {
        return this.prisma.userAchievement.create({
            data: { userId, achievementId },
        });
    }

    async hasAchievement(userId, achievementId) {
        const record = await this.prisma.userAchievement.findUnique({
            where: { userId_achievementId: { userId, achievementId } },
        });
        return !!record;
    }

    async getUserQuizCompletionCount(userId) {
        return this.prisma.progress.count({
            where: {
                userId,
                completed: true,
                module: { type: 'QUIZ' },
            },
        });
    }
}

module.exports = QuizRepository;
