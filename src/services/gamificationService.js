/**
 * BLL — Gamification Service.
 * Core engine for XP calculation, leveling, and achievement unlocking.
 */

const { getLevelForXP, XP_REWARDS } = require('../utils/xpConfig');

class GamificationService {
    constructor(userRepository, quizRepository, progressRepository) {
        this.userRepository = userRepository;
        this.quizRepository = quizRepository;
        this.progressRepository = progressRepository;
    }

    /**
     * Calculate XP reward based on module type and score.
     * @param {string} moduleType - VIDEO, TEXT, QUIZ, PUZZLE, SIMULATION
     * @param {number|null} score - Score percentage (0-100), used for quiz bonus
     * @returns {number} XP earned
     */
    calculateXP(moduleType, score = null) {
        const key = `COMPLETE_${moduleType}`;
        let xp = XP_REWARDS[key] || 10;

        // Bonus XP for perfect quiz score
        if (moduleType === 'QUIZ' && score === 100) {
            xp += XP_REWARDS.PERFECT_QUIZ_SCORE;
        }

        return xp;
    }

    /**
     * Process XP gain: update user's total XP, check for level-up.
     * @param {number} userId
     * @param {number} xpEarned
     * @returns {{ user, leveledUp: boolean, previousLevel: number }}
     */
    async processXP(userId, xpEarned) {
        const user = await this.userRepository.findById(userId);
        const previousLevel = user.level;
        const newTotalXP = user.xp + xpEarned;

        const { level: newLevel, title: newTitle } = getLevelForXP(newTotalXP);
        await this.userRepository.updateXP(user.id, newTotalXP, newLevel, newTitle);

        const updatedUser = await this.userRepository.findById(userId);

        return {
            user: updatedUser,
            leveledUp: newLevel > previousLevel,
            previousLevel,
        };
    }

    /**
     * Check and unlock any achievements the user now qualifies for.
     * @param {number} userId
     * @returns {Array} Newly unlocked achievements
     */
    async checkAchievements(userId) {
        const allAchievements = await this.quizRepository.findAllAchievements();
        const newlyUnlocked = [];

        for (const achievement of allAchievements) {
            // Skip if already unlocked
            const hasIt = await this.quizRepository.hasAchievement(userId, achievement.id);
            if (hasIt) continue;

            // Evaluate criteria
            const qualified = await this.evaluateCriteria(userId, achievement.criteria);
            if (qualified) {
                await this.quizRepository.unlockAchievement(userId, achievement.id);
                newlyUnlocked.push(achievement);
            }
        }

        return newlyUnlocked;
    }

    /**
     * Evaluate if a user meets an achievement's criteria.
     * @param {number} userId
     * @param {object} criteria - e.g. { type: "quiz_count", value: 5 }
     */
    async evaluateCriteria(userId, criteria) {
        switch (criteria.type) {
            case 'quiz_count': {
                const count = await this.quizRepository.getUserQuizCompletionCount(userId);
                return count >= criteria.value;
            }
            case 'module_complete': {
                const count = await this.progressRepository.getCompletedCount(userId);
                return count >= criteria.value;
            }
            case 'puzzle_count': {
                const count = await this.progressRepository.getCompletedCountByType(userId, 'PUZZLE');
                return count >= criteria.value;
            }
            case 'simulation_count': {
                const count = await this.progressRepository.getCompletedCountByType(userId, 'SIMULATION');
                return count >= criteria.value;
            }
            case 'level_reached': {
                const user = await this.userRepository.findById(userId);
                return user.level >= criteria.value;
            }
            case 'xp_total': {
                const user = await this.userRepository.findById(userId);
                return user.xp >= criteria.value;
            }
            default:
                return false;
        }
    }
}

module.exports = GamificationService;
