/**
 * Controller — Course.
 * Handles course creation, retrieval, module addition, enrollment,
 * module completion (XP rewards), and progress tracking.
 */

const createCourseController = (courseService) => ({
    async create(req, res, next) {
        try {
            const course = await courseService.createCourse({
                ...req.body,
                createdBy: req.user.id,
            });
            res.status(201).json({ success: true, data: { course } });
        } catch (error) {
            next(error);
        }
    },

    async getAll(req, res, next) {
        try {
            const filters = {
                subject: req.query.subject,
                grade: req.query.grade ? parseInt(req.query.grade) : undefined,
            };
            const courses = await courseService.getAllCourses(filters);
            res.json({ success: true, data: { courses } });
        } catch (error) {
            next(error);
        }
    },

    async getById(req, res, next) {
        try {
            const courseId = parseInt(req.params.id);
            const course = await courseService.getCourse(courseId);
            res.json({ success: true, data: { course } });
        } catch (error) {
            next(error);
        }
    },

    async addModule(req, res, next) {
        try {
            const courseId = parseInt(req.params.id);
            const module = await courseService.addModule(courseId, req.body);
            res.status(201).json({ success: true, data: { module } });
        } catch (error) {
            next(error);
        }
    },

    async updateModule(req, res, next) {
        try {
            const moduleId = parseInt(req.params.moduleId);
            const module = await courseService.updateModule(moduleId, req.body);
            res.json({ success: true, data: { module } });
        } catch (error) {
            next(error);
        }
    },

    async deleteModule(req, res, next) {
        try {
            const moduleId = parseInt(req.params.moduleId);
            await courseService.deleteModule(moduleId);
            res.json({ success: true, message: 'Module deleted' });
        } catch (error) {
            next(error);
        }
    },

    async enroll(req, res, next) {
        try {
            const courseId = parseInt(req.params.id);
            const enrollment = await courseService.enrollStudent(req.user.id, courseId);
            res.status(201).json({ success: true, data: { enrollment } });
        } catch (error) {
            next(error);
        }
    },

    async getMyCourses(req, res, next) {
        try {
            const courses = await courseService.getStudentCourses(req.user.id);
            res.json({ success: true, data: { courses } });
        } catch (error) {
            next(error);
        }
    },

    /**
     * POST /api/modules/:moduleId/complete
     * Complete a module — awards XP, checks level-up, triggers achievements.
     */
    async completeModule(req, res, next) {
        try {
            const moduleId = parseInt(req.params.moduleId);
            const { score } = req.body || {};

            const result = await courseService.completeModule(req.user.id, moduleId, { score });

            const message = result.alreadyCompleted
                ? 'Module already completed'
                : result.leveledUp
                    ? `🎉 Level Up! You are now Level ${result.newLevel} — "${result.newTitle}"`
                    : `✅ Module completed! +${result.xpEarned} XP`;

            res.json({ success: true, message, data: result });
        } catch (error) {
            next(error);
        }
    },

    /**
     * GET /api/courses/:id/progress
     * Get completed module IDs for a user in a specific course.
     */
    async getCourseProgress(req, res, next) {
        try {
            const courseId = parseInt(req.params.id);
            const completedModuleIds = await courseService.getModuleProgress(req.user.id, courseId);
            res.json({ success: true, data: { completedModuleIds } });
        } catch (error) {
            next(error);
        }
    },
});

module.exports = createCourseController;
