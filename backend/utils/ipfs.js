const axios = require('axios');
const FormData = require('form-data');

const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_SECRET = process.env.PINATA_SECRET_API_KEY;
const GATEWAY = process.env.PINATA_GATEWAY || 'https://gateway.pinata.cloud/ipfs/';

/**
 * Upload a base64 image buffer to IPFS via Pinata
 * @param {Buffer} buffer - image buffer
 * @param {string} filename - original filename
 * @returns {string} - IPFS CID
 */
exports.uploadToIPFS = async (buffer, filename) => {
  try {
    if (!PINATA_API_KEY || PINATA_API_KEY === 'your_pinata_api_key') {
      // Mock CID for development without Pinata credentials
      const mockCid = `QmMock${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      console.log(`⚠️  IPFS mock mode — CID: ${mockCid}`);
      return mockCid;
    }

    const formData = new FormData();
    formData.append('file', buffer, {
      filename: filename || 'image.jpg',
      contentType: 'image/jpeg'
    });

    const metadata = JSON.stringify({ name: filename });
    formData.append('pinataMetadata', metadata);

    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_SECRET
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      }
    );

    return response.data.IpfsHash;
  } catch (error) {
    console.error('IPFS upload error:', error.message);
    throw new Error('Failed to upload image to IPFS');
  }
};

/**
 * Get the full gateway URL for an IPFS CID
 */
exports.getIPFSUrl = (cid) => {
  if (!cid) return null;
  if (cid.startsWith('QmMock')) return `https://picsum.photos/seed/${cid}/400/300`;
  return `${GATEWAY}${cid}`;
};
