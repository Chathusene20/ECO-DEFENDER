
import express from 'express';

import {
    registerUser,
    loginUser,
    getCurrentUser,
    logoutUser
} from '../controllers/authController.js';

import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();


// AUTHENTICATION ROUTES


// Register a new player
router.post('/register', registerUser);

// Login an existing player
router.post('/login', loginUser);

// Get current logged-in player
router.get('/me', requireAuth, getCurrentUser);

// Logout the current player
router.post('/logout', logoutUser);

export default router;
