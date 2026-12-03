
import mongoose from 'mongoose';
import User from '../models/user.js';
import Score from '../models/score.js';
import { checkAndAwardAchievements } from '../services/achievementService.js';

// Complete a game level and save the player's progress
export async function completeLevel(req, res) {
    const { level, score } = req.body;

    // Validate level
    if (
        !Number.isInteger(level) ||
        level < 1 ||
        level > 5
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid level. Level must be between 1 and 5.'
        });
    }

    // Level 1 score is calculated by the backend.
    // Other levels still receive their score from the frontend.
    if (
        level !== 1 &&
        (!Number.isInteger(score) || score < 0)
    ) {
        return res.status(400).json({
            success: false,
            message: 'Score must be a non-negative whole number.'
        });
    }

    const finalScore = level === 1 ? 180 : score;

    let session;

    try {
        session = await mongoose.startSession();

        let result;

        await session.withTransaction(async () => {
            const user = await User.findById(
                req.session.userId
            ).session(session);

            if (!user) {
                result = {
                    status: 404,
                    body: {
                        success: false,
                        message: 'Player not found.'
                    }
                };
                return;
            }

            // Check whether the level is unlocked
            if (!user.unlockedLevels.includes(level)) {
                result = {
                    status: 403,
                    body: {
                        success: false,
                        message: 'This level is locked. Complete the previous level first.'
                    }
                };
                return;
            }

            const firstCompletion =
                !user.completedLevels.includes(level);

            // Save the level attempt
            await Score.create(
                [{
                    player: user._id,
                    level,
                    score: finalScore,
                    completed: true
                }],
                { session }
            );

            // Save Level 1 waste only on first completion
            if (level === 1 && firstCompletion) {
                user.inventory = {
                    plastic: 6,
                    metal: 6,
                    organic: 6
                };
            }

            // Update the player's best score for this level
            const levelKey = `level${level}`;
            const previousBest = user.levelScores[levelKey] || 0;

            if (finalScore > previousBest) {
                user.levelScores[levelKey] = finalScore;
            }

            // Recalculate current total score
            user.totalScore = Object.values(user.levelScores)
                .reduce((total, levelScore) => total + levelScore, 0);

            // Preserve the player's all-time best score
            user.lifetimeBestScore = Math.max(
                user.lifetimeBestScore || 0,
                user.totalScore
            );

            // Mark level as completed
            if (firstCompletion) {
                user.completedLevels.push(level);
            }

            // Unlock the next level
            if (
                level < 5 &&
                !user.unlockedLevels.includes(level + 1)
            ) {
                user.unlockedLevels.push(level + 1);
            }

            // Automatically award eligible achievements
            const newlyAwardedAchievements =
                await checkAndAwardAchievements(user);

            // Save all player changes
            await user.save({ session });

            result = {
                status: 200,
                body: {
                    success: true,
                    message: `Level ${level} completed successfully!`,
                    progress: {
                        completedLevels: user.completedLevels,
                        unlockedLevels: user.unlockedLevels,
                        levelScores: user.levelScores,
                        totalScore: user.totalScore,
                        lifetimeBestScore: user.lifetimeBestScore,
                        inventory: user.inventory
                    },
                    newlyAwardedAchievements
                }
            };
        });

        return res.status(result.status).json(result.body);

    } catch (error) {
        console.error('Complete level transaction error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to complete the level. Please try again.'
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
}


// Reset the current game progress when the player chooses Play Again
export async function resetGameProgress(req, res) {
    let session;

    try {
        session = await mongoose.startSession();

        let result;

        await session.withTransaction(async () => {
            const user = await User.findById(
                req.session.userId
            ).session(session);

            if (!user) {
                result = {
                    status: 404,
                    body: {
                        success: false,
                        message: 'Player not found.'
                    }
                };
                return;
            }

            // Preserve the all-time best score
            user.lifetimeBestScore = Math.max(
                user.lifetimeBestScore || 0,
                user.totalScore || 0
            );

            // Reset current game progression
            user.completedLevels = [];
            user.unlockedLevels = [1];

            // Reset current game scores
            user.totalScore = 0;

            user.levelScores = {
                level1: 0,
                level2: 0,
                level3: 0,
                level4: 0,
                level5: 0
            };

            // Reset collected waste
            user.inventory = {
                plastic: 0,
                metal: 0,
                organic: 0
            };

            // Reset recycled products
            user.products = {
                plasticPots: 0,
                compostPackets: 0,
                metalTools: 0
            };

            // Keep achievements and historical Score records
            await user.save({ session });

            result = {
                status: 200,
                body: {
                    success: true,
                    message: 'Game progress reset successfully!',
                    progress: {
                        completedLevels: user.completedLevels,
                        unlockedLevels: user.unlockedLevels,
                        totalScore: user.totalScore,
                        lifetimeBestScore: user.lifetimeBestScore,
                        levelScores: user.levelScores,
                        inventory: user.inventory,
                        products: user.products
                    }
                }
            };
        });

        return res.status(result.status).json(result.body);

    } catch (error) {
        console.error('Reset game progress error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to reset game progress. Please try again.'
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
}
