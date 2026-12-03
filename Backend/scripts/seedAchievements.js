
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Achievement from '../models/achievement.js';

dotenv.config();

// Initial achievements for ECO-DEFENDER
const achievements = [
    {
        code: 'first_steps',
        name: 'First Steps',
        description: 'Complete Level 1 - Ocean Cleanup.',
        icon: '🌊',
        criteria: {
            type: 'complete_level',
            level: 1
        }
    },
    {
        code: 'recycling_hero',
        name: 'Recycling Hero',
        description: 'Complete Level 2 - Eco Recycling Factory.',
        icon: '♻️',
        criteria: {
            type: 'complete_level',
            level: 2
        }
    },
    {
        code: 'reef_protector',
        name: 'Reef Protector',
        description: 'Complete Level 3 - Reef Restoration.',
        icon: '🪸',
        criteria: {
            type: 'complete_level',
            level: 3
        }
    },
    {
        code: 'marine_guardian',
        name: 'Marine Guardian',
        description: 'Complete Level 4 - Marine Animal Rescue.',
        icon: '🐢',
        criteria: {
            type: 'complete_level',
            level: 4
        }
    },
    {
        code: 'deep_sea_champion',
        name: 'Deep Sea Champion',
        description: 'Complete Level 5 - Deep Sea Guardian.',
        icon: '🏆',
        criteria: {
            type: 'complete_level',
            level: 5
        }
    },
    {
        code: 'ocean_legend',
        name: 'Ocean Legend',
        description: 'Complete all five game levels.',
        icon: '👑',
        criteria: {
            type: 'complete_all_levels'
        }
    }
];

// Insert achievements into MongoDB
async function seedAchievements() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is missing from the environment configuration.');
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB connected for achievement seeding.');

        for (const achievementData of achievements) {
            await Achievement.updateOne(
                { code: achievementData.code },
                { $set: achievementData },
                { upsert: true }
            );
        }

        console.log('Achievements seeded successfully!');

    } catch (error) {
        console.error('Achievement seeding error:', error);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

seedAchievements();
