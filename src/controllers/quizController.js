/**
 * Controller — Quiz.
 * Handles quiz questions retrieval and submission with the full
 * "Complete Quiz" flow: score → XP → level-up check → achievements.
 */

const createQuizController = (quizService) => ({
    /**
     * GET /api/quiz/:moduleId
     * Fetch a quiz module's questions (content) for the frontend.
     * Strips correctAnswers so the client doesn't see answers ahead of time.
     */
    async getQuiz(req, res, next) {
        try {
            const moduleId = parseInt(req.params.moduleId);
            const quizModule = await quizService.getQuizModule(moduleId);

            // Strip correctAnswers from the response so the client can't cheat
            const { correctAnswers: _removed, ...safeContent } = quizModule.content || {};

            res.json({
                success: true,
                data: {
                    module: {
                        id: quizModule.id,
                        title: quizModule.title,
                        xpReward: quizModule.xpReward,
                        courseId: quizModule.courseId,
                        content: safeContent,
                    },
                },
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * POST /api/quiz/:moduleId/submit
     * Submit quiz answers → score → XP → level-up check → achievements.
     */
    async submitQuiz(req, res, next) {
        try {
            const moduleId = parseInt(req.params.moduleId);
            const { answers } = req.body;

            const result = await quizService.evaluateAndReward(req.user.id, moduleId, answers);

            res.json({
                success: true,
                message: result.leveledUp
                    ? `🎉 Level Up! You are now Level ${result.newLevel} — "${result.newTitle}"`
                    : 'Quiz completed!',
                data: result,
            });
        } catch (error) {
            next(error);
        }
    },
});

module.exports = createQuizController;
