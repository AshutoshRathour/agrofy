const { ethers } = require('ethers');

// Minimal ABI for the Agrofy contract
const CONTRACT_ABI = [
  "function registerProduct(string productId, string farmerName, string location, uint256 timestamp) external returns (bool)",
  "function updateStage(string productId, string stage, string actorName, uint256 timestamp) external returns (bool)",
  "function getProduct(string productId) external view returns (string, string, string, uint256, string)",
  "event ProductRegistered(string productId, string farmerName, uint256 timestamp)",
  "event StageUpdated(string productId, string stage, string actorName, uint256 timestamp)"
];

let contract = null;
let provider = null;

const getContract = () => {
  if (contract) return contract;

  try {
    const rpcUrl = process.env.BLOCKCHAIN_RPC_URL || 'http://127.0.0.1:8545';
    const privateKey = process.env.DEPLOYER_PRIVATE_KEY;
    const contractAddress = process.env.CONTRACT_ADDRESS;

    if (!privateKey || privateKey === 'your_hardhat_account_private_key' ||
        !contractAddress || contractAddress === '0x0000000000000000000000000000000000000000') {
      return null; // Blockchain not configured — mock mode
    }

    provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);
    contract = new ethers.Contract(contractAddress, CONTRACT_ABI, wallet);
    return contract;
  } catch (err) {
    console.error('Blockchain connection error:', err.message);
    return null;
  }
};

/**
 * Register product on blockchain
 */
exports.registerProductOnChain = async (productId, farmerName, location) => {
  try {
    const c = getContract();
    if (!c) {
      console.log('⚠️  Blockchain mock mode — skipping on-chain registration');
      return { txHash: `0xMock${Date.now().toString(16)}`, success: true };
    }

    const tx = await c.registerProduct(
      productId,
      farmerName,
      location,
      Math.floor(Date.now() / 1000)
    );
    const receipt = await tx.wait();
    return { txHash: receipt.hash, success: true };
  } catch (err) {
    console.error('Blockchain register error:', err.message);
    return { txHash: null, success: false, error: err.message };
  }
};

/**
 * Update product stage on blockchain
 */
exports.updateStageOnChain = async (productId, stage, actorName) => {
  try {
    const c = getContract();
    if (!c) {
      return { txHash: `0xMock${Date.now().toString(16)}`, success: true };
    }

    const tx = await c.updateStage(
      productId,
      stage,
      actorName,
      Math.floor(Date.now() / 1000)
    );
    const receipt = await tx.wait();
    return { txHash: receipt.hash, success: true };
  } catch (err) {
    console.error('Blockchain stage update error:', err.message);
    return { txHash: null, success: false };
  }
};
