
import User from '../models/user.js';

// Get the leaderboard
export async function getLeaderboard(req, res) {
    try {
        const players = await User.find()
            .select('username lifetimeBestScore completedLevels')
            .sort({
                lifetimeBestScore: -1,
                username: 1
            })
            .limit(10)
            .lean();

        // Add ranking positions
        const leaderboard = players.map((player, index) => ({
            rank: index + 1,
            username: player.username,
            totalScore: player.lifetimeBestScore || 0,
            completedLevels: player.completedLevels.length
        }));

        return res.status(200).json({
            success: true,
            message: 'Leaderboard retrieved successfully!',
            leaderboard
        });

    } catch (error) {
        console.error('Leaderboard error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve the leaderboard.'
        });
    }
}
