const Product = require('../models/Product');
const { calculateTrustScore } = require('../utils/trustScore');
const { getIPFSUrl } = require('../utils/ipfs');

// @desc  Get full product journey (public) — enhanced with distributor chain
// @route GET /api/consumer/product/:productId
exports.getProductJourney = async (req, res) => {
  try {
    const product = await Product.findOne({ productId: req.params.productId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // Recalculate trust score
    const { trustScore, trustBreakdown } = calculateTrustScore(product);
    product.trustScore = trustScore;
    product.trustBreakdown = trustBreakdown;
    await product.save();

    // Build the full journey timeline
    const timeline = product.stages.map(s => ({
      stage: s.stage,
      actorName: s.actorName,
      timestamp: s.timestamp,
      data: s.data,
      txHash: s.txHash
    }));

    // Build distributor chain
    const distributorChain = (product.distributors || []).map(d => ({
      distributorName: d.distributorName,
      sellingPrice: d.sellingPrice,
      status: d.status,
      assignedAt: d.assignedAt,
      logistics: d.logistics || {}
    }));

    const response = {
      productId: product.productId,
      name: product.name,
      category: product.category,
      description: product.description,
      quantity: product.quantity,
      unit: product.unit,
      harvestDate: product.harvestDate,
      currentStage: product.currentStage,
      origin: product.farmerLocation,
      farmerName: product.farmerName,
      basePrice: product.basePrice,
      sellingPrice: product.retail?.sellingPrice,
      storeLocation: product.retail?.storeLocation,
      storeName: product.retail?.storeName,
      imageUrls: product.images.map(cid => getIPFSUrl(cid)),
      logistics: product.logistics,
      distributorChain,
      manufacturingInfo: product.manufacturingInfo || {},
      timeline,
      trustScore: product.trustScore,
      trustBreakdown: product.trustBreakdown,
      reviews: product.reviews,
      blockchainTxHash: product.blockchainTxHash,
      qrCode: product.qrCode,
      qrUrl: product.qrUrl,
      createdAt: product.createdAt,
      // Authenticity info
      authenticity: {
        isBlockchainVerified: !!product.blockchainTxHash,
        registeredOn: product.createdAt,
        totalStages: product.stages.length,
        totalDistributors: (product.distributors || []).length,
        qrGenerated: !!product.qrCode
      }
    };

    res.json({ success: true, product: response });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Add consumer review (public)
// @route POST /api/consumer/product/:productId/review
exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be 1–5' });
    }

    const product = await Product.findOne({ productId: req.params.productId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    product.reviews.push({ rating: Number(rating), comment });
    const { trustScore, trustBreakdown } = calculateTrustScore(product);
    product.trustScore = trustScore;
    product.trustBreakdown = trustBreakdown;
    await product.save();

    res.json({ success: true, message: 'Thank you for your review!', trustScore });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
