const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying AgrofyTraceability contract...");

  const [deployer] = await ethers.getSigners();
  console.log(`📋 Deploying with account: ${deployer.address}`);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`💰 Account balance: ${ethers.formatEther(balance)} ETH`);

  const AgrofyTraceability = await ethers.getContractFactory("AgrofyTraceability");
  const contract = await AgrofyTraceability.deploy();
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log(`✅ AgrofyTraceability deployed to: ${contractAddress}`);

  // Save the address to a file for easy reference
  const deployInfo = {
    contractAddress,
    deployerAddress: deployer.address,
    network: hre.network.name,
    deployedAt: new Date().toISOString()
  };

  fs.writeFileSync(
    path.join(__dirname, "../deployment.json"),
    JSON.stringify(deployInfo, null, 2)
  );

  console.log("\n📄 Deployment info saved to deployment.json");
  console.log("\n📝 Add this to your backend .env:");
  console.log(`CONTRACT_ADDRESS=${contractAddress}`);
  console.log(`DEPLOYER_PRIVATE_KEY=<your-hardhat-account-private-key>`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
