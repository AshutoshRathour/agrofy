const express = require('express');
const router = express.Router();
const { updateRetailData, getProductForRetailer, getMyRetailProducts } = require('../controllers/retailerController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my-products', protect, authorize('retailer'), getMyRetailProducts);
router.get('/product/:productId', protect, authorize('retailer'), getProductForRetailer);
router.put('/update/:productId', protect, authorize('retailer'), updateRetailData);

module.exports = router;
