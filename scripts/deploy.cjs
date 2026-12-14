#!/usr/bin/env node
/**
 * KHC-DE Deploy Script — Avalanche Fuji Testnet
 *
 * Deploys (in order):
 *   1. MockUSDC          — test ERC-20 token
 *   2. KHCRegistry       — on-chain company registry
 *   3. Escrow            — payment escrow (uses MockUSDC)
 *   4. PaymentSplitter   — revenue split (uses MockUSDC)
 *
 * Writes deployed addresses to:  deployments/fuji.json
 *
 * Usage (via npm script):
 *   npm run deploy:fuji
 *
 * Or directly:
 *   npx hardhat run scripts/deploy.cjs --network fuji
 */

const { ethers, network } = require("hardhat");
const fs   = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("\n=== KHC-DE Contract Deployment ===");
  console.log(`Network  : ${network.name} (chainId ${network.config.chainId})`);
  console.log(`Deployer : ${deployer.address}`);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`Balance  : ${ethers.formatEther(balance)} AVAX\n`);

  if (balance === 0n) {
    throw new Error(
      "Deployer wallet has 0 AVAX. " +
      "Get Fuji test AVAX at: https://faucet.avax.network/"
    );
  }

  // 1. MockUSDC
  console.log("1/4 Deploying MockUSDC…");
  const MockUSDC = await ethers.getContractFactory("MockUSDC");
  const mockUSDC = await MockUSDC.deploy();
  await mockUSDC.waitForDeployment();
  const mockUSDCAddress = await mockUSDC.getAddress();
  console.log(`    ✓ MockUSDC          → ${mockUSDCAddress}`);

  // 2. KHCRegistry
  console.log("2/4 Deploying KHCRegistry…");
  const KHCRegistry = await ethers.getContractFactory("KHCRegistry");
  const registry = await KHCRegistry.deploy();
  await registry.waitForDeployment();
  const registryAddress = await registry.getAddress();
  console.log(`    ✓ KHCRegistry       → ${registryAddress}`);

  // 3. Escrow
  console.log("3/4 Deploying Escrow…");
  const Escrow = await ethers.getContractFactory("Escrow");
  const escrow = await Escrow.deploy();
  await escrow.waitForDeployment();
  const escrowAddress = await escrow.getAddress();
  console.log(`    ✓ Escrow            → ${escrowAddress}`);

  // 4. PaymentSplitter
  console.log("4/4 Deploying PaymentSplitter…");
  const PaymentSplitter = await ethers.getContractFactory("PaymentSplitter");
  const splitter = await PaymentSplitter.deploy();
  await splitter.waitForDeployment();
  const splitterAddress = await splitter.getAddress();
  console.log(`    ✓ PaymentSplitter   → ${splitterAddress}`);

  // Write deployment record
  const deployments = {
    network:         network.name,
    chainId:         network.config.chainId,
    deployedAt:      new Date().toISOString(),
    deployer:        deployer.address,
    MockUSDC:        mockUSDCAddress,
    KHCRegistry:     registryAddress,
    Escrow:          escrowAddress,
    PaymentSplitter: splitterAddress,
  };

  const outDir  = path.join(__dirname, "..", "deployments");
  const outFile = path.join(outDir, "fuji.json");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(deployments, null, 2), "utf8");

  console.log(`\n✓ Deployment record written → ${outFile}`);
  console.log("\n--- Add these to your .env ---");
  console.log(`KHC_REGISTRY_ADDRESS=${registryAddress}`);
  console.log(`KHC_ESCROW_ADDRESS=${escrowAddress}`);
  console.log(`KHC_PAYMENT_SPLITTER_ADDRESS=${splitterAddress}`);
  console.log(`KHC_MOCK_USDC_ADDRESS=${mockUSDCAddress}`);
  console.log("\n--- View on Snowtrace ---");
  console.log(`https://testnet.snowtrace.io/address/${registryAddress}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
