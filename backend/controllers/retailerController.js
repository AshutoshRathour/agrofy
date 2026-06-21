const Product = require('../models/Product');
const { calculateTrustScore } = require('../utils/trustScore');
const { updateStageOnChain } = require('../utils/blockchain');
const { getIPFSUrl } = require('../utils/ipfs');

// @desc  Add retail data (Retailer)
// @route PUT /api/retailer/update/:productId
exports.updateRetailData = async (req, res) => {
  try {
    const { sellingPrice, stock, storeLocation, storeName, shelfLife } = req.body;

    const product = await Product.findOne({ productId: req.params.productId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    if (product.currentStage !== 'distributor') {
      return res.status(400).json({
        success: false,
        message: `Product is at stage '${product.currentStage}', retailer can only update after distributor stage`
      });
    }

    const { txHash } = await updateStageOnChain(product.productId, 'retailer', req.user.name);

    product.retailer = req.user._id;
    product.currentStage = 'retailer';
    product.retail = {
      sellingPrice: Number(sellingPrice),
      stock: Number(stock),
      storeLocation,
      storeName,
      shelfLife
    };

    product.stages.push({
      stage: 'retailer',
      actorId: req.user._id,
      actorName: req.user.name,
      timestamp: new Date(),
      data: product.retail,
      txHash
    });

    const { trustScore, trustBreakdown } = calculateTrustScore(product);
    product.trustScore = trustScore;
    product.trustBreakdown = trustBreakdown;
    await product.save();

    res.json({
      success: true,
      message: 'Retail data added successfully',
      product: { ...product.toObject(), imageUrls: product.images.map(cid => getIPFSUrl(cid)) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get product for retailer
// @route GET /api/retailer/product/:productId
exports.getProductForRetailer = async (req, res) => {
  try {
    const product = await Product.findOne({ productId: req.params.productId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    res.json({
      success: true,
      product: { ...product.toObject(), imageUrls: product.images.map(cid => getIPFSUrl(cid)) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get all products handled by retailer
// @route GET /api/retailer/my-products
exports.getMyRetailProducts = async (req, res) => {
  try {
    const products = await Product.find({ retailer: req.user._id }).sort({ updatedAt: -1 });
    res.json({
      success: true,
      products: products.map(p => ({ ...p.toObject(), imageUrls: p.images.map(cid => getIPFSUrl(cid)) }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
