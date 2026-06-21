const express = require('express');
const router = express.Router();
const { getProductJourney, addReview } = require('../controllers/consumerController');

// Public routes — no auth required
router.get('/product/:productId', getProductJourney);
router.post('/product/:productId/review', addReview);

module.exports = router;
