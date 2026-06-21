const Product = require('../models/Product');
const { calculateTrustScore } = require('../utils/trustScore');
const { updateStageOnChain } = require('../utils/blockchain');
const { getIPFSUrl } = require('../utils/ipfs');

// @desc  Add logistics data (Distributor) — supports both legacy and multi-distributor
// @route PUT /api/distributor/update/:productId
exports.updateLogistics = async (req, res) => {
  try {
    const {
      transportType, temperature, humidity,
      pickupLocation, deliveryLocation,
      pickupTime, deliveryTime, vehicleId, notes,
      sellingPrice
    } = req.body;

    const product = await Product.findOne({ productId: req.params.productId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    if (product.currentStage !== 'farmer' && product.currentStage !== 'distributor') {
      return res.status(400).json({
        success: false,
        message: `Product is at stage '${product.currentStage}', distributor can only update after farmer stage`
      });
    }

    // Update on blockchain
    const { txHash } = await updateStageOnChain(product.productId, 'distributor', req.user.name);

    const logisticsData = {
      transportType, temperature: Number(temperature), humidity: Number(humidity),
      pickupLocation, deliveryLocation,
      pickupTime: pickupTime ? new Date(pickupTime) : undefined,
      deliveryTime: deliveryTime ? new Date(deliveryTime) : undefined,
      vehicleId, notes
    };

    // Update legacy fields for backward compatibility
    product.distributor = req.user._id;
    product.currentStage = 'distributor';
    product.logistics = logisticsData;

    // Also update the entry in distributors[] if this distributor is assigned
    const distEntry = product.distributors.find(
      d => d.distributorId.toString() === req.user._id.toString()
    );
    if (distEntry) {
      distEntry.logistics = logisticsData;
      distEntry.status = 'in-transit';
      if (sellingPrice) distEntry.sellingPrice = Number(sellingPrice);
    } else {
      // Self-assigning distributor — add to distributors[]
      product.distributors.push({
        distributorId: req.user._id,
        distributorName: req.user.name,
        assignedAt: new Date(),
        assignedBy: product.farmer,
        sellingPrice: sellingPrice ? Number(sellingPrice) : 0,
        status: 'in-transit',
        logistics: logisticsData
      });
    }

    product.stages.push({
      stage: 'distributor',
      actorId: req.user._id,
      actorName: req.user.name,
      timestamp: new Date(),
      data: logisticsData,
      txHash
    });

    const { trustScore, trustBreakdown } = calculateTrustScore(product);
    product.trustScore = trustScore;
    product.trustBreakdown = trustBreakdown;
    await product.save();

    res.json({
      success: true,
      message: 'Logistics data added successfully',
      product: { ...product.toObject(), imageUrls: product.images.map(cid => getIPFSUrl(cid)) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get product details for distributor
// @route GET /api/distributor/product/:productId
exports.getProductForDistributor = async (req, res) => {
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

// @desc  Get all products handled by distributor (legacy + multi-distributor)
// @route GET /api/distributor/my-products
exports.getMyDistributions = async (req, res) => {
  try {
    const products = await Product.find({
      $or: [
        { distributor: req.user._id },
        { 'distributors.distributorId': req.user._id }
      ]
    }).sort({ updatedAt: -1 });

    res.json({
      success: true,
      products: products.map(p => ({ ...p.toObject(), imageUrls: p.images.map(cid => getIPFSUrl(cid)) }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get products assigned to this distributor
// @route GET /api/distributor/assigned-products
exports.getAssignedProducts = async (req, res) => {
  try {
    const products = await Product.find({
      'distributors.distributorId': req.user._id
    }).sort({ updatedAt: -1 });

    const result = products.map(p => {
      const myEntry = p.distributors.find(
        d => d.distributorId.toString() === req.user._id.toString()
      );
      return {
        ...p.toObject(),
        imageUrls: p.images.map(cid => getIPFSUrl(cid)),
        myDistributorEntry: myEntry || null
      };
    });

    res.json({ success: true, products: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Set or update selling price for an assigned product
// @route PUT /api/distributor/selling-price/:productId
exports.updateSellingPrice = async (req, res) => {
  try {
    const { sellingPrice } = req.body;
    if (!sellingPrice || sellingPrice <= 0) {
      return res.status(400).json({ success: false, message: 'Valid selling price required' });
    }

    const product = await Product.findOne({ productId: req.params.productId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // Find this distributor's entry
    const distEntry = product.distributors.find(
      d => d.distributorId.toString() === req.user._id.toString()
    );
    if (!distEntry) {
      return res.status(403).json({ success: false, message: 'You are not assigned to this product' });
    }

    distEntry.sellingPrice = Number(sellingPrice);
    await product.save();

    res.json({
      success: true,
      message: 'Selling price updated',
      sellingPrice: distEntry.sellingPrice
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
