/**
 * BLL — Course Service.
 * Handles course/module creation, enrollment, retrieval, and module completion
 * with XP rewards, level-ups, and achievement checks.
 */

const AppError = require('../utils/AppError');
const { validateRequired } = require('../utils/validators');

class CourseService {
    constructor(courseRepository, progressRepository, gamificationService) {
        this.courseRepository = courseRepository;
        this.progressRepository = progressRepository;
        this.gamificationService = gamificationService;
    }

    async createCourse(data) {
        const { valid, missing } = validateRequired(data, ['title', 'subject', 'grade', 'createdBy']);
        if (!valid) {
            throw new AppError(`Missing required fields: ${missing.join(', ')}`, 400);
        }
        return this.courseRepository.create(data);
    }

    async getCourse(courseId) {
        const course = await this.courseRepository.findById(courseId);
        if (!course) {
            throw new AppError('Course not found', 404);
        }
        return course;
    }

    async getAllCourses(filters) {
        return this.courseRepository.findAll(filters);
    }

    async addModule(courseId, moduleData) {
        const course = await this.courseRepository.findById(courseId);
        if (!course) {
            throw new AppError('Course not found', 404);
        }
        return this.courseRepository.createModule({ ...moduleData, courseId });
    }

    async updateModule(moduleId, data) {
        const mod = await this.courseRepository.findModuleById(moduleId);
        if (!mod) throw new AppError('Module not found', 404);
        return this.courseRepository.updateModule(moduleId, data);
    }

    async deleteModule(moduleId) {
        const mod = await this.courseRepository.findModuleById(moduleId);
        if (!mod) throw new AppError('Module not found', 404);
        // Remove related progress records first to avoid FK constraint
        await this.progressRepository.deleteByModule(moduleId);
        return this.courseRepository.deleteModule(moduleId);
    }

    async enrollStudent(userId, courseId) {
        const course = await this.courseRepository.findById(courseId);
        if (!course) {
            throw new AppError('Course not found', 404);
        }

        const existing = await this.courseRepository.findEnrollment(userId, courseId);
        if (existing) {
            throw new AppError('Already enrolled in this course', 400);
        }

        return this.courseRepository.enrollUser(userId, courseId);
    }

    async getStudentCourses(userId) {
        return this.courseRepository.findUserCourses(userId);
    }

    /**
     * Complete a module — award XP, check level-up, check achievements.
     * Idempotent: if already completed, returns existing progress without re-awarding.
     *
     * @param {number} userId
     * @param {number} moduleId
     * @param {{ score?: number }} data - optional score for quiz/puzzle
     * @returns {{ xpEarned, totalXP, leveledUp, newLevel, newTitle, newAchievements, alreadyCompleted }}
     */
    async completeModule(userId, moduleId, data = {}) {
        // 1. Look up the module
        const mod = await this.courseRepository.findModuleById(moduleId);
        if (!mod) {
            throw new AppError('Module not found', 404);
        }

        // 2. Check if already completed — idempotent
        const existing = await this.progressRepository.findByUserAndModule(userId, moduleId);
        if (existing && existing.completed) {
            return {
                alreadyCompleted: true,
                xpEarned: 0,
                totalXP: (await this.courseRepository.prisma.user.findUnique({ where: { id: userId } })).xp,
                leveledUp: false,
                newLevel: null,
                newTitle: null,
                newAchievements: [],
                score: existing.score,
            };
        }

        // 3. Determine XP reward — use the module's xpReward field
        const xpEarned = mod.xpReward || this.gamificationService.calculateXP(mod.type, data.score || null);

        // 4. Save progress
        await this.progressRepository.upsert(userId, moduleId, {
            score: data.score !== undefined ? data.score : null,
            completed: true,
            xpEarned,
        });

        // 5. Process XP (update user total, check level-up)
        const { user, leveledUp } = await this.gamificationService.processXP(userId, xpEarned);

        // 6. Check for new achievements
        const newAchievements = await this.gamificationService.checkAchievements(userId);

        return {
            alreadyCompleted: false,
            xpEarned,
            totalXP: user.xp,
            leveledUp,
            newLevel: user.level,
            newTitle: user.title,
            newAchievements: newAchievements.map(a => ({
                name: a.name,
                description: a.description,
                icon: a.icon,
            })),
            score: data.score !== undefined ? data.score : null,
        };
    }

    /**
     * Get user's completed module IDs for a course (for progress tracking on course detail page).
     */
    async getModuleProgress(userId, courseId) {
        return this.progressRepository.getUserCompletedModuleIds(userId, courseId);
    }
}

module.exports = CourseService;
