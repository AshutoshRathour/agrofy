const QRCode = require('qrcode');

/**
 * Generate a QR code as base64 data URL
 * @param {string} productId 
 * @returns {string} base64 PNG
 */
exports.generateQRCode = async (productId) => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const url = `${frontendUrl}/product/${productId}`;

  const qrDataUrl = await QRCode.toDataURL(url, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    margin: 2,
    color: {
      dark: '#000080',  // Navy blue — tricolor theme
      light: '#ffffff'  // White background
    },
    width: 300
  });

  return { qrCode: qrDataUrl, qrUrl: url };
};
