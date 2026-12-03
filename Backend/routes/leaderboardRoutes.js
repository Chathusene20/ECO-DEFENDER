
import express from 'express';

import { getLeaderboard } from '../controllers/leaderboardController.js';

const router = express.Router();

// Get the top 10 players ranked by total score
router.get('/', getLeaderboard);

export default router;
