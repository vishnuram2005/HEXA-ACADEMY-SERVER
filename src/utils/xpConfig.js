/**
 * XP Configuration — Level thresholds, title mappings, and reward values.
 * The BLL (gamificationService) uses these to determine level-ups and title changes.
 */

// XP rewards for different activity types
const XP_REWARDS = {
    COMPLETE_VIDEO: 10,
    COMPLETE_TEXT: 5,
    COMPLETE_QUIZ: 20,
    COMPLETE_PUZZLE: 25,
    COMPLETE_SIMULATION: 30,
    PERFECT_QUIZ_SCORE: 15, // bonus
};

// Level thresholds — cumulative XP needed to reach each level
const LEVEL_THRESHOLDS = [
    { level: 1, xpRequired: 0, title: 'Newcomer' },
    { level: 2, xpRequired: 50, title: 'Learner' },
    { level: 3, xpRequired: 150, title: 'Explorer' },
    { level: 4, xpRequired: 300, title: 'Scholar' },
    { level: 5, xpRequired: 500, title: 'Great Schooler' },
    { level: 6, xpRequired: 800, title: 'Scientist' },
    { level: 7, xpRequired: 1200, title: 'Physicist' },
    { level: 8, xpRequired: 1800, title: 'Mastermind' },
    { level: 9, xpRequired: 2500, title: 'Genius' },
    { level: 10, xpRequired: 3500, title: 'Legend' },
];

/**
 * Determine the level and title for a given total XP.
 * @param {number} totalXP
 * @returns {{ level: number, title: string }}
 */
function getLevelForXP(totalXP) {
    let result = LEVEL_THRESHOLDS[0];
    for (const threshold of LEVEL_THRESHOLDS) {
        if (totalXP >= threshold.xpRequired) {
            result = threshold;
        } else {
            break;
        }
    }
    return { level: result.level, title: result.title };
}

module.exports = { XP_REWARDS, LEVEL_THRESHOLDS, getLevelForXP };
