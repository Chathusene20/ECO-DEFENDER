
import express from 'express';

import {
    getAchievements,
    getPlayerAchievements
} from '../controllers/achievementController.js';

import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

// Get all available achievements
router.get('/', getAchievements);

// Get achievements earned by the logged-in player
router.get('/my-achievements', requireAuth, getPlayerAchievements);

export default router;
