const express = require('express');
const router = express.Router();
const { updateLogistics, getProductForDistributor, getMyDistributions, getAssignedProducts, updateSellingPrice } = require('../controllers/distributorController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my-products', protect, authorize('distributor'), getMyDistributions);
router.get('/assigned-products', protect, authorize('distributor'), getAssignedProducts);
router.get('/product/:productId', protect, authorize('distributor'), getProductForDistributor);
router.put('/update/:productId', protect, authorize('distributor'), updateLogistics);
router.put('/selling-price/:productId', protect, authorize('distributor'), updateSellingPrice);

module.exports = router;
