
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/authRoutes.js';
import playerRoutes from './routes/playerRoutes.js';
import gameRoutes from './routes/gameRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';

import { errorHandler } from './middleware/errorHandler.js';

// ENVIRONMENT CONFIGURATION

dotenv.config();
const app = express();

// Trust the reverse proxy when deployed
if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

const PORT = process.env.PORT || 5000;

// Check required environment variables
if (!process.env.MONGO_URI) {
    console.error('ERROR: MONGO_URI is missing from .env');
    process.exit(1);
}

if (!process.env.SESSION_SECRET) {
    console.error('ERROR: SESSION_SECRET is missing from .env');
    process.exit(1);
}

// MIDDLEWARE CONFIGURATION

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));

// Parse incoming JSON data
app.use(express.json({ limit: '10kb' }));

// Parse URL-encoded data
app.use(express.urlencoded({ extended: true }));

// RATE LIMITING

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: 'Too many requests. Please try again later.'
    }
});

app.use('/api/', limiter);

// SESSION CONFIGURATION

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI,
        collectionName: 'sessions'
    }),

    cookie: {
    httpOnly: true,

    secure: process.env.NODE_ENV === 'production',

    sameSite: process.env.NODE_ENV === 'production'
        ? 'none'
        : 'lax',

    maxAge: 24 * 60 * 60 * 1000,

    path: '/'
}
    
}));

// TEST ROUTES

// Backend status
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'ECO-DEFENDER Backend is running!'
    });
});

// API health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Backend API is working!',

        database: mongoose.connection.readyState === 1
            ? 'Connected'
            : 'Disconnected'
    });
});

// API ROUTES

// Authentication routes
app.use('/api/auth', authRoutes);

// Player management routes
app.use('/api/player', playerRoutes);

// Game routes – handles level completion and score submission
app.use('/api/game', gameRoutes);

// Leaderboard routes – retrieves the top 10 players
app.use('/api/leaderboard', leaderboardRoutes);

// Achievement routes – manages available and earned achievements
app.use('/api/achievements', achievementRoutes);

// CENTRAL ERROR HANDLING MIDDLEWARE

app.use(errorHandler);

// MONGODB CONNECTION AND SERVER STARTUP

async function startServer() {
    try {
        console.log('Connecting to MongoDB...');

        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB connected successfully!');

        app.listen(PORT, () => {
            console.log(`ECO-DEFENDER server running on port ${PORT}`);
            console.log(`Local URL: http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
}

// Start the backend server
startServer();
