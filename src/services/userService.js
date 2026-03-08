/**
 * BLL — User Service.
 * Handles user profile operations and leaderboard.
 */

const AppError = require('../utils/AppError');

class UserService {
    constructor(userRepository, progressRepository) {
        this.userRepository = userRepository;
        this.progressRepository = progressRepository;
    }

    async getProfile(userId) {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new AppError('User not found', 404);
        }
        return user;
    }

    async updateProfile(userId, data) {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new AppError('User not found', 404);
        }
        // Build update payload, only including fields that are provided
        const updateData = {};
        if (data.name !== undefined) updateData.name = data.name;
        if (data.email !== undefined) updateData.email = data.email;
        if (data.username !== undefined) updateData.username = data.username;
        if (data.avatarUrl !== undefined) updateData.avatarUrl = data.avatarUrl;
        if (data.dob !== undefined) updateData.dob = data.dob ? new Date(data.dob) : null;
        if (data.grade !== undefined) updateData.grade = data.grade;
        if (data.school !== undefined) updateData.school = data.school;
        if (data.department !== undefined) updateData.department = data.department;
        if (data.specialization !== undefined) updateData.specialization = data.specialization;
        if (data.bio !== undefined) updateData.bio = data.bio;
        if (data.links !== undefined) updateData.links = data.links;

        return this.userRepository.prisma.user.update({
            where: { id: userId },
            data: updateData,
        });
    }

    async getLeaderboard(limit = 10) {
        return this.userRepository.findLeaderboard(limit);
    }

    async getAllUsers() {
        return this.userRepository.findAll();
    }

    async getAchievements(userId) {
        const allAchievements = await this.userRepository.prisma.achievement.findMany();
        const userAchievements = await this.userRepository.prisma.userAchievement.findMany({
            where: { userId },
            select: { achievementId: true, unlockedAt: true },
        });
        const unlockedIds = new Set(userAchievements.map(ua => ua.achievementId));
        return allAchievements.map(a => ({
            ...a,
            unlocked: unlockedIds.has(a.id),
            unlockedAt: userAchievements.find(ua => ua.achievementId === a.id)?.unlockedAt || null,
        }));
    }

    async getStudentProgress(userId) {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new AppError('User not found', 404);
        }

        const progress = await this.progressRepository.findUserProgress(userId);
        const completedCount = await this.progressRepository.getCompletedCount(userId);

        return {
            user: {
                id: user.id,
                name: user.name,
                xp: user.xp,
                level: user.level,
                title: user.title,
            },
            completedModules: completedCount,
            progress,
        };
    }
    /**
     * Returns all analytics data for the student dashboard charts.
     */
    async getAnalytics(userId) {
        const [weeklyXP, quizScores, subjectMastery, courseCompletion] = await Promise.all([
            this.progressRepository.getWeeklyXPHistory(userId),
            this.progressRepository.getQuizScores(userId),
            this.progressRepository.getSubjectMastery(userId),
            this.progressRepository.getCourseCompletionStats(userId),
        ]);
        return { weeklyXP, quizScores, subjectMastery, courseCompletion };
    }

    /**
     * Returns real-time profile stats: enrolled courses, quizzes done, weekly XP, day streak.
     */
    async getProfileStats(userId) {
        const user = await this.userRepository.findById(userId);
        if (!user) throw new AppError('User not found', 404);

        if (user.role === 'TEACHER' || user.role === 'ADMIN') {
            const [classCount, studentCount, quizCount] = await Promise.all([
                this.userRepository.prisma.classroom.count({ where: { teacherId: userId } }),
                this.userRepository.prisma.classroomMember.count({
                    where: { classroom: { teacherId: userId }, user: { role: 'STUDENT' } }
                }),
                this.userRepository.prisma.module.count({
                    where: { type: 'QUIZ', course: { createdBy: userId } }
                })
            ]);
            return {
                enrolledCourses: classCount, // Using enrollment label for consistency in UI for now
                activeClassrooms: classCount,
                totalStudents: studentCount,
                quizzesDone: quizCount, // Using quizzesDone label for consistency
                quizzesCreated: quizCount,
            };
        }

        const [enrolledCount, quizCount, weeklyXP, streakDays, courseProgress] = await Promise.all([
            this.userRepository.prisma.enrollment.count({ where: { userId } }),
            this.progressRepository.getQuizCount(userId),
            this.progressRepository.getWeeklyXPHistory(userId),
            this.progressRepository.getStreakDays(userId),
            this.progressRepository.getCourseProgressSummary(userId),
        ]);
        const weeklyXPTotal = weeklyXP.reduce((sum, d) => sum + d.xp, 0);
        return {
            enrolledCourses: enrolledCount,
            quizzesDone: quizCount,
            weeklyXP: weeklyXPTotal,
            weeklyXPHistory: weeklyXP,
            streakDays,
            courseProgress,
        };
    }
}

module.exports = UserService;
