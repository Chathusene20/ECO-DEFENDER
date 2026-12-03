
import User from '../models/user.js';
import Achievement from '../models/achievement.js';

// Get all active achievements
export async function getAchievements(req, res) {
    try {
        const achievements = await Achievement.find({
            active: true
        }).select('-__v');

        return res.status(200).json({
            success: true,
            message: 'Achievements retrieved successfully!',
            achievements
        });

    } catch (error) {
        console.error('Get achievements error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve achievements.'
        });
    }
}

// Get the logged-in player's earned achievements
export async function getPlayerAchievements(req, res) {
    try {
        const user = await User.findById(req.session.userId)
            .select('achievements');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Player not found.'
            });
        }

        const achievements = await Achievement.find({
            code: { $in: user.achievements },
            active: true
        }).select('-__v');

        return res.status(200).json({
            success: true,
            message: 'Player achievements retrieved successfully!',
            achievements
        });

    } catch (error) {
        console.error('Get player achievements error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve player achievements.'
        });
    }
}
