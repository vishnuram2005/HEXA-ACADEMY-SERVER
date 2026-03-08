/**
 * BLL — Quiz Service.
 * Handles quiz evaluation, scoring, and triggers gamification rewards.
 * This is the core "Complete Quiz" flow from the architecture spec.
 */

const AppError = require('../utils/AppError');

class QuizService {
    constructor(quizRepository, progressRepository, gamificationService) {
        this.quizRepository = quizRepository;
        this.progressRepository = progressRepository;
        this.gamificationService = gamificationService;
    }

    /**
     * Get a quiz module by ID (for the quiz page to load questions).
     */
    async getQuizModule(moduleId) {
        const quizModule = await this.quizRepository.findQuizModule(moduleId);
        if (!quizModule) {
            throw new AppError('Quiz module not found', 404);
        }
        return quizModule;
    }

    /**
     * Evaluate quiz answers and reward XP.
     * Flow: DAL (get quiz) → BLL (score + XP) → DAL (save progress) → BLL (gamification)
     *
     * @param {number} userId
     * @param {number} moduleId
     * @param {Array} answers - Student's answers [{ questionIndex, answer }]
     * @returns {{ score, xpEarned, leveledUp, newLevel, newTitle, newAchievements }}
     */
    async evaluateAndReward(userId, moduleId, answers) {
        // 1. DAL: Get the quiz module
        const quizModule = await this.quizRepository.findQuizModule(moduleId);
        if (!quizModule) {
            throw new AppError('Quiz module not found', 404);
        }

        // 2. Check if already completed
        const existingProgress = await this.progressRepository.findByUserAndModule(userId, moduleId);
        if (existingProgress && existingProgress.completed) {
            throw new AppError('Quiz already completed', 400);
        }

        // 3. BLL: Calculate score
        const quizContent = quizModule.content;
        const score = this.calculateScore(answers, quizContent.correctAnswers || []);

        // 4. BLL: Calculate XP reward
        const xpEarned = this.gamificationService.calculateXP('QUIZ', score);

        // 5. DAL: Save progress
        await this.progressRepository.upsert(userId, moduleId, {
            score,
            completed: true,
            xpEarned,
        });

        // 6. BLL: Process XP (level-up check)
        const { user, leveledUp, previousLevel } = await this.gamificationService.processXP(
            userId,
            xpEarned
        );

        // 7. BLL: Check for new achievements
        const newAchievements = await this.gamificationService.checkAchievements(userId);

        return {
            score,
            xpEarned,
            totalXP: user.xp,
            leveledUp,
            newLevel: user.level,
            newTitle: user.title,
            previousLevel,
            newAchievements: newAchievements.map((a) => ({
                name: a.name,
                description: a.description,
                icon: a.icon,
            })),
        };
    }

    /**
     * Score calculation: percentage of correct answers.
     * @param {Array} studentAnswers
     * @param {Array} correctAnswers
     * @returns {number} Score 0-100
     */
    calculateScore(studentAnswers, correctAnswers) {
        if (!correctAnswers.length) return 100;

        let correct = 0;
        for (let i = 0; i < correctAnswers.length; i++) {
            const studentAnswer = studentAnswers.find((a) => a.questionIndex === i);
            if (studentAnswer && studentAnswer.answer === correctAnswers[i]) {
                correct++;
            }
        }

        return Math.round((correct / correctAnswers.length) * 100);
    }
}

module.exports = QuizService;
