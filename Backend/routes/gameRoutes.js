
import express from 'express';

import {
    completeLevel,
    resetGameProgress
} from '../controllers/gameController.js';

import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

// Complete a level (login required)
router.post('/complete-level', requireAuth, completeLevel);

// Reset current game progress (login required)
router.post('/reset-progress', requireAuth, resetGameProgress);

export default router;
