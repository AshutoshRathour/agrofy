const { v4: uuidv4 } = require('uuid');
const Product = require('../models/Product');
const User = require('../models/User');
const { uploadToIPFS, getIPFSUrl } = require('../utils/ipfs');
const { generateQRCode } = require('../utils/qrCode');
const { calculateTrustScore } = require('../utils/trustScore');
const { registerProductOnChain } = require('../utils/blockchain');

// @desc  Create product (Farmer)
// @route POST /api/products/create
exports.createProduct = async (req, res) => {
  try {
    const {
      name, quantity, unit, harvestDate, basePrice,
      farmerLocation, description, category, images, // base64 array
      manufacturingInfo, distributorIds // optional array of distributor user IDs
    } = req.body;

    if (!name || !quantity || !harvestDate || !basePrice || !farmerLocation) {
      return res.status(400).json({ success: false, message: 'Missing required product fields' });
    }

    const productId = `AGFY-${uuidv4().split('-')[0].toUpperCase()}`;

    // Upload images to IPFS
    let imageCIDs = [];
    if (images && images.length > 0) {
      for (const img of images.slice(0, 5)) { // max 5 images
        try {
          // img is base64 string like "data:image/jpeg;base64,..."
          const base64Data = img.replace(/^data:image\/\w+;base64,/, '');
          const buffer = Buffer.from(base64Data, 'base64');
          const cid = await uploadToIPFS(buffer, `${productId}-${Date.now()}.jpg`);
          imageCIDs.push(cid);
        } catch (ipfsErr) {
          console.error('IPFS single image error:', ipfsErr.message);
        }
      }
    }

    // Register on blockchain
    const { txHash } = await registerProductOnChain(
      productId,
      req.user.name,
      farmerLocation
    );

    // Generate QR code
    const { qrCode, qrUrl } = await generateQRCode(productId);

    // Build distributors array if IDs provided
    let distributorsArr = [];
    if (distributorIds && distributorIds.length > 0) {
      const distributorUsers = await User.find({
        _id: { $in: distributorIds },
        role: 'distributor'
      });
      distributorsArr = distributorUsers.map(d => ({
        distributorId: d._id,
        distributorName: d.name,
        assignedAt: new Date(),
        assignedBy: req.user._id,
        sellingPrice: 0,
        status: 'assigned',
        logistics: {}
      }));
    }

    // Create product in DB
    const product = await Product.create({
      productId,
      name,
      quantity: Number(quantity),
      unit: unit || 'kg',
      harvestDate: new Date(harvestDate),
      basePrice: Number(basePrice),
      farmerLocation,
      description,
      category: category || 'General',
      images: imageCIDs,
      farmer: req.user._id,
      farmerName: req.user.name,
      currentStage: 'farmer',
      blockchainTxHash: txHash,
      qrCode,
      qrUrl,
      distributors: distributorsArr,
      manufacturingInfo: manufacturingInfo || {},
      stages: [{
        stage: 'farmer',
        actorId: req.user._id,
        actorName: req.user.name,
        timestamp: new Date(),
        data: { location: farmerLocation, harvestDate, quantity, basePrice },
        txHash
      }]
    });

    // Calculate initial trust score
    const { trustScore, trustBreakdown } = calculateTrustScore(product);
    product.trustScore = trustScore;
    product.trustBreakdown = trustBreakdown;
    await product.save();

    res.status(201).json({
      success: true,
      product: {
        ...product.toObject(),
        imageUrls: imageCIDs.map(cid => getIPFSUrl(cid))
      }
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get farmer's products
// @route GET /api/products/my
exports.getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ farmer: req.user._id }).sort({ createdAt: -1 });
    const withUrls = products.map(p => ({
      ...p.toObject(),
      imageUrls: p.images.map(cid => getIPFSUrl(cid))
    }));
    res.json({ success: true, products: withUrls });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get product by productId
// @route GET /api/products/:productId
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ productId: req.params.productId });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const { trustScore, trustBreakdown } = calculateTrustScore(product);
    product.trustScore = trustScore;
    product.trustBreakdown = trustBreakdown;
    await product.save();

    res.json({
      success: true,
      product: {
        ...product.toObject(),
        imageUrls: product.images.map(cid => getIPFSUrl(cid))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Add review (consumer)
// @route POST /api/products/:productId/review
exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const product = await Product.findOne({ productId: req.params.productId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    product.reviews.push({ rating: Number(rating), comment });
    const { trustScore, trustBreakdown } = calculateTrustScore(product);
    product.trustScore = trustScore;
    product.trustBreakdown = trustBreakdown;
    await product.save();

    res.json({ success: true, message: 'Review added', trustScore });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Assign distributors to a product (Farmer)
// @route POST /api/products/:productId/assign-distributors
exports.assignDistributors = async (req, res) => {
  try {
    const { distributorIds } = req.body;
    if (!distributorIds || !distributorIds.length) {
      return res.status(400).json({ success: false, message: 'distributorIds array required' });
    }

    const product = await Product.findOne({ productId: req.params.productId, farmer: req.user._id });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found or not yours' });
    }

    // Find valid distributor users
    const distributorUsers = await User.find({
      _id: { $in: distributorIds },
      role: 'distributor'
    });

    if (!distributorUsers.length) {
      return res.status(400).json({ success: false, message: 'No valid distributors found' });
    }

    // Add new distributors (avoid duplicates)
    const existingIds = product.distributors.map(d => d.distributorId.toString());
    const newEntries = distributorUsers
      .filter(d => !existingIds.includes(d._id.toString()))
      .map(d => ({
        distributorId: d._id,
        distributorName: d.name,
        assignedAt: new Date(),
        assignedBy: req.user._id,
        sellingPrice: 0,
        status: 'assigned',
        logistics: {}
      }));

    product.distributors.push(...newEntries);
    await product.save();

    res.json({
      success: true,
      message: `${newEntries.length} distributor(s) assigned`,
      distributors: product.distributors
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get all registered distributors (for farmer to assign)
// @route GET /api/products/distributors/available
exports.getAvailableDistributors = async (req, res) => {
  try {
    const distributors = await User.find({ role: 'distributor' })
      .select('name email organization location phone licenseNumber')
      .sort({ name: 1 });
    res.json({ success: true, distributors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
