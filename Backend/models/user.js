
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
    {
        // User account information
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            minlength: 3
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 8
        },

        // Level progression
        completedLevels: {
            type: [Number],
            default: []
        },

        unlockedLevels: {
            type: [Number],
            default: [1]
        },

        // Overall score
        totalScore: {
            type: Number,
            default: 0,
            min: 0
        },

        lifetimeBestScore: {
          type: Number,
          default: 0,
          min: 0
        },
        // Individual level scores
        levelScores: {
            level1: { type: Number, default: 0, min: 0 },
            level2: { type: Number, default: 0, min: 0 },
            level3: { type: Number, default: 0, min: 0 },
            level4: { type: Number, default: 0, min: 0 },
            level5: { type: Number, default: 0, min: 0 }
        },

        // Collected waste inventory
        inventory: {
            plastic: { type: Number, default: 0, min: 0 },
            metal: { type: Number, default: 0, min: 0 },
            organic: { type: Number, default: 0, min: 0 }
        },

        // Recycled products
        products: {
            plasticPots: { type: Number, default: 0, min: 0 },
            compostPackets: { type: Number, default: 0, min: 0 },
            metalTools: { type: Number, default: 0, min: 0 }
        },

        // Earned achievement identifiers
        achievements: {
            type: [String],
            default: []
        }
    },
    {
        timestamps: true
    }
);

// Hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 12);
});

const User = mongoose.model('User', userSchema);

export default User;
