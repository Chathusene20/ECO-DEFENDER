
import Achievement from '../models/achievement.js';

// Automatically award achievements based on player progress
export async function checkAndAwardAchievements(user) {
    try {
        // Get all active achievements
        const achievements = await Achievement.find({
            active: true
        });

        // Store newly earned achievements
        const newlyAwarded = [];

        for (const achievement of achievements) {
            // Skip achievements already earned
            if (user.achievements.includes(achievement.code)) {
                continue;
            }

            const criteria = achievement.criteria;
            let qualified = false;

            // Check completion of a specific level
            if (criteria.type === 'complete_level') {
                qualified = user.completedLevels.includes(
                    criteria.level
                );
            }

            // Check whether all five levels are completed
            else if (criteria.type === 'complete_all_levels') {
                qualified = [1, 2, 3, 4, 5].every(level =>
                    user.completedLevels.includes(level)
                );
            }

            // Check total score
            else if (criteria.type === 'total_score') {
                qualified = user.totalScore >= criteria.target;
            }

            // Check collected waste quantity
            else if (criteria.type === 'collect_waste') {
                const item = criteria.item;

                qualified =
                    item in user.inventory &&
                    user.inventory[item] >= criteria.target;
            }

            // Check created product quantity
            else if (criteria.type === 'create_product') {
                const item = criteria.item;

                qualified =
                    item in user.products &&
                    user.products[item] >= criteria.target;
            }

            // Award the achievement if the player qualifies
            if (qualified) {
                user.achievements.push(achievement.code);

                newlyAwarded.push({
                    code: achievement.code,
                    name: achievement.name,
                    description: achievement.description,
                    icon: achievement.icon
                });
            }
        }

        
    
        return newlyAwarded;

    } catch (error) {
        console.error('Achievement service error:', error);
        throw error;
    }
}
