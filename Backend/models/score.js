
import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema(
    {
        // Player who achieved this score
        player: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        // Level completed or attempted
        level: {
            type: Number,
            required: true,
            enum: [1, 2, 3, 4, 5]
        },

        // Score achieved in this attempt
        score: {
            type: Number,
            required: true,
            min: 0,
            validate: {
                validator: Number.isInteger,
                message: 'Score must be a whole number.'
            }
        },

        // Whether the player completed this level
        completed: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// Improve searching for a player's score history
scoreSchema.index({
    player: 1,
    level: 1,
    createdAt: -1
});

const Score = mongoose.model('Score', scoreSchema);

export default Score;
