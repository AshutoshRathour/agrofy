/**
 * Calculate trust score for a product (0–100)
 * Returns both score and a breakdown array
 */
exports.calculateTrustScore = (product) => {
  const breakdown = [];
  let totalScore = 0;

  // 1. Images (0–20)
  const imageCount = (product.images || []).length;
  const imageScore = Math.min(imageCount * 7, 20);
  breakdown.push({
    label: 'Product Images',
    score: imageScore,
    max: 20,
    detail: imageCount > 0
      ? `${imageCount} image(s) uploaded to IPFS`
      : 'No images uploaded — adds credibility'
  });
  totalScore += imageScore;

  // 2. Location data (0–15)
  const hasLocation = !!product.farmerLocation;
  const locationScore = hasLocation ? 15 : 0;
  breakdown.push({
    label: 'Origin Location',
    score: locationScore,
    max: 15,
    detail: hasLocation
      ? `Verified origin: ${product.farmerLocation}`
      : 'No location data provided'
  });
  totalScore += locationScore;

  // 3. Completed stages (0–30)
  const stages = product.stages || [];
  const stageNames = stages.map(s => s.stage);
  const hasDistributor = stageNames.includes('distributor');
  const hasRetailer = stageNames.includes('retailer');

  let stageScore = 10; // farmer stage always present
  if (hasDistributor) stageScore += 10;
  if (hasRetailer) stageScore += 10;

  breakdown.push({
    label: 'Supply Chain Stages',
    score: stageScore,
    max: 30,
    detail: `${stages.length}/3 stages completed (Farmer${hasDistributor ? ' → Distributor' : ''}${hasRetailer ? ' → Retailer' : ''})`
  });
  totalScore += stageScore;

  // 4. Logistics data completeness (0–15)
  const logistics = product.logistics || {};
  const logFields = ['transportType', 'temperature', 'pickupLocation', 'deliveryLocation', 'pickupTime', 'deliveryTime'];
  const filledLogFields = logFields.filter(f => logistics[f] !== undefined && logistics[f] !== null && logistics[f] !== '');
  const logisticsScore = Math.round((filledLogFields.length / logFields.length) * 15);

  breakdown.push({
    label: 'Logistics Transparency',
    score: logisticsScore,
    max: 15,
    detail: hasDistributor
      ? `${filledLogFields.length}/${logFields.length} logistics fields filled`
      : 'Awaiting distributor data'
  });
  totalScore += logisticsScore;

  // 5. Timeline completeness (0–10)
  const daysInTransit = hasDistributor
    ? Math.abs((new Date() - new Date(product.createdAt)) / (1000 * 60 * 60 * 24))
    : 0;
  const timelineScore = daysInTransit > 0 ? (daysInTransit <= 30 ? 10 : 5) : 0;

  breakdown.push({
    label: 'Timeline Data',
    score: timelineScore,
    max: 10,
    detail: daysInTransit > 0
      ? `Product in transit for ${Math.round(daysInTransit)} day(s)`
      : 'No transit timeline yet'
  });
  totalScore += timelineScore;

  // 6. Reviews (0–10)
  const reviews = product.reviews || [];
  const reviewScore = reviews.length > 0
    ? Math.min(reviews.length * 3, 10)
    : 0;
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  breakdown.push({
    label: 'Consumer Reviews',
    score: reviewScore,
    max: 10,
    detail: reviews.length > 0
      ? `${reviews.length} review(s), avg rating: ${avgRating}/5`
      : 'No reviews yet'
  });
  totalScore += reviewScore;

  return {
    trustScore: Math.min(Math.round(totalScore), 100),
    trustBreakdown: breakdown
  };
};
