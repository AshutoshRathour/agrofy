const express = require('express');
const router = express.Router();
const { createProduct, getMyProducts, getProduct, addReview, assignDistributors, getAvailableDistributors } = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

router.post('/create', protect, authorize('farmer'), createProduct);
router.get('/my', protect, authorize('farmer'), getMyProducts);
router.get('/distributors/available', protect, authorize('farmer'), getAvailableDistributors);
router.post('/:productId/assign-distributors', protect, authorize('farmer'), assignDistributors);
router.get('/:productId', protect, getProduct);
router.post('/:productId/review', addReview);

module.exports = router;
