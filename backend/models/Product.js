const mongoose = require('mongoose');

const stageSchema = new mongoose.Schema({
  stage: {
    type: String,
    enum: ['farmer', 'distributor', 'retailer'],
    required: true
  },
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  actorName: String,
  timestamp: { type: Date, default: Date.now },
  data: mongoose.Schema.Types.Mixed,
  txHash: String // Blockchain transaction hash
});

// Sub-schema for each distributor entry
const distributorEntrySchema = new mongoose.Schema({
  distributorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  distributorName: { type: String, required: true },
  assignedAt: { type: Date, default: Date.now },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // farmer who assigned
  sellingPrice: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['assigned', 'accepted', 'in-transit', 'delivered'],
    default: 'assigned'
  },
  logistics: {
    transportType: String,
    temperature: Number,
    humidity: Number,
    pickupLocation: String,
    deliveryLocation: String,
    pickupTime: Date,
    deliveryTime: Date,
    vehicleId: String,
    notes: String
  }
});

// Manufacturing info sub-schema
const manufacturingInfoSchema = new mongoose.Schema({
  batchNumber: { type: String, trim: true },
  manufacturingDate: Date,
  expiryDate: Date,
  certifications: [{ type: String }],
  organicCertified: { type: Boolean, default: false },
  grade: { type: String, trim: true }
}, { _id: false });

const productSchema = new mongoose.Schema({
  productId: {
    type: String,
    unique: true,
    required: true
  },

  // Farmer data
  name: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'kg' },
  harvestDate: { type: Date, required: true },
  basePrice: { type: Number, required: true },
  farmerLocation: { type: String, required: true },
  description: { type: String },
  category: { type: String, default: 'Vegetable' },

  // IPFS image hashes
  images: [{ type: String }], // IPFS CIDs

  // Farmer reference
  farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  farmerName: String,

  // Current stage
  currentStage: {
    type: String,
    enum: ['farmer', 'distributor', 'retailer', 'consumer'],
    default: 'farmer'
  },

  // Multi-distributor support
  distributors: [distributorEntrySchema],

  // Legacy single distributor (backward compat)
  distributor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  logistics: {
    transportType: String,
    temperature: Number,
    humidity: Number,
    pickupLocation: String,
    deliveryLocation: String,
    pickupTime: Date,
    deliveryTime: Date,
    vehicleId: String,
    notes: String
  },

  // Retailer data
  retailer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  retail: {
    sellingPrice: Number,
    stock: Number,
    storeLocation: String,
    storeName: String,
    shelfLife: String
  },

  // Manufacturing Info
  manufacturingInfo: manufacturingInfoSchema,

  // Stage history
  stages: [stageSchema],

  // Trust Score
  trustScore: { type: Number, default: 0 },
  trustBreakdown: [{ label: String, score: Number, max: Number, detail: String }],

  // QR
  qrCode: { type: String }, // base64 QR image
  qrUrl: { type: String },

  // Blockchain
  blockchainTxHash: String,
  blockchainProductId: String,

  // Reviews
  reviews: [{
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    createdAt: { type: Date, default: Date.now }
  }],

  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

productSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Product', productSchema);
