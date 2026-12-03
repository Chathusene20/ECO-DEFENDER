
import mongoose from 'mongoose';
import User from '../models/user.js';
import { checkAndAwardAchievements } from '../services/achievementService.js';

// Get the logged-in player's complete profile
export async function getPlayerProfile(req, res) {
    try {
        const user = await User.findById(req.session.userId)
            .select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Player not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Player profile retrieved successfully!',
            player: {
                id: user._id,
                username: user.username,
                email: user.email,
                completedLevels: user.completedLevels,
                unlockedLevels: user.unlockedLevels,
                totalScore: user.totalScore,
                lifetimeBestScore: user.lifetimeBestScore,
                levelScores: user.levelScores,
                inventory: user.inventory,
                products: user.products,
                achievements: user.achievements,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        console.error('Get player profile error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve player profile.'
        });
    }
}

// Recycle one waste item into a manufactured product
export async function recycleWaste(req, res) {
    const { wasteType } = req.body;

    const recyclingOptions = {
        plastic: 'plasticPots',
        organic: 'compostPackets',
        metal: 'metalTools'
    };

    if (!Object.hasOwn(recyclingOptions, wasteType)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid waste type.'
        });
    }

    const session = await mongoose.startSession();

    try {
        let result;

        await session.withTransaction(async () => {
            const user = await User.findById(req.session.userId)
                .session(session);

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

            if (user.completedLevels.length === 0) {
                result = {
                    status: 403,
                    body: {
                        success: false,
                        message: 'Complete Level 1 before recycling waste.'
                    }
                };
                return;
            }

            if (user.inventory[wasteType] < 1) {
                result = {
                    status: 400,
                    body: {
                        success: false,
                        message: 'You do not have enough waste to recycle.'
                    }
                };
                return;
            }

        
            const productType = recyclingOptions[wasteType];

            // Reduce the available waste
            user.inventory[wasteType] -= 1;

            // Increase the manufactured products
            user.products[productType] += 1;

            // Check whether the player has earned new achievements
            const newlyAwardedAchievements =
            await checkAndAwardAchievements(user);

            // Save the updated progress and achievements
            await user.save({ session });

    
            result = {
                 status: 200,
                    body: {
                          success: true,
                          message: 'Waste recycled successfully!',
                          inventory: user.inventory,
                          products: user.products,
                          newlyAwardedAchievements
                 }
              };
        });

        return res.status(result.status).json(result.body);

    } catch (error) {
        console.error('Recycle waste transaction error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to recycle waste.'
        });

    } finally {
        await session.endSession();
    }
}
