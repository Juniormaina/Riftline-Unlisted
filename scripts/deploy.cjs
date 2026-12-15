#!/usr/bin/env node
/** Deploys RiftlineRegistry and writes deployments/<network>.json */
const { ethers, network } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`Network ${network.name} | deployer ${deployer.address} | ${ethers.formatEther(balance)} AVAX`);
  if (balance === 0n) throw new Error("Deployer has 0 AVAX. Fuji faucet: https://faucet.avax.network/");

  const registry = await ethers.deployContract("RiftlineRegistry");
  await registry.waitForDeployment();
  const address = await registry.getAddress();

  const dir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, `${network.name}.json`),
    JSON.stringify({ network: network.name, chainId: network.config.chainId, deployedAt: new Date().toISOString(), deployer: deployer.address, RiftlineRegistry: address }, null, 2)
  );
  console.log(`RiftlineRegistry -> ${address}\nAdd to .env: REGISTRY_ADDRESS=${address}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
