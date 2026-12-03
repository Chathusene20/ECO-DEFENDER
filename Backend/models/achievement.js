
import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        icon: {
            type: String,
            default: '🏆'
        },

        criteria: {
            type: {
                type: String,
                required: true,
                enum: [
                    'complete_level',
                    'total_score',
                    'collect_waste',
                    'create_product',
                    'complete_all_levels'
                ]
            },

            level: {
                type: Number,
                min: 1,
                max: 5
            },

            target: {
                type: Number,
                min: 0
            },

            item: {
                type: String,
                trim: true
            }
        },

        active: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

const Achievement = mongoose.model(
    'Achievement',
    achievementSchema
);

export default Achievement;
