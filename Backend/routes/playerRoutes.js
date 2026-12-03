
import express from 'express';

import {
    getPlayerProfile,
    recycleWaste
} from '../controllers/playerController.js';

import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

// Get the logged-in player's profile
router.get('/profile', requireAuth, getPlayerProfile);

// Recycle one waste item into a product
router.post('/recycle', requireAuth, recycleWaste);

export default router;
