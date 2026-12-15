/** Avalanche Fuji helpers for RiftlineRegistry. */
import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import './env.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FUJI_CHAIN_ID = 43113;
export const RPC_URL = process.env.RPC_URL || 'https://api.avax-test.network/ext/bc/C/rpc';

const ABI = [
  'function verifyCompany(string id, string companyName, string country, string sector, uint256 score, string dossierHash) external',
  'function getCompany(string id) external view returns (tuple(string companyName, string country, string sector, uint256 score, string dossierHash, uint256 verifiedAt, bool exists))',
  'function count() external view returns (uint256)',
];

let provider = null;
const getProvider = () => (provider ??= new ethers.JsonRpcProvider(RPC_URL, { chainId: FUJI_CHAIN_ID, name: 'avalanche-fuji' }, { staticNetwork: true }));

function registryAddress() {
  if (process.env.REGISTRY_ADDRESS) return process.env.REGISTRY_ADDRESS;
  const f = path.join(ROOT, 'deployments', 'fuji.json');
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8')).RiftlineRegistry;
  throw new Error('Registry address not found. Run `npm run deploy:fuji` and set REGISTRY_ADDRESS in .env');
}

const contract = (write = false) => {
  if (write && !process.env.PRIVATE_KEY) throw new Error('PRIVATE_KEY not set');
  const runner = write ? new ethers.Wallet(process.env.PRIVATE_KEY, getProvider()) : getProvider();
  return new ethers.Contract(registryAddress(), ABI, runner);
};

export async function getChainStatus() {
  const p = getProvider();
  const status = { network: 'avalanche-fuji', chainId: FUJI_CHAIN_ID, blockNumber: await p.getBlockNumber() };
  try { status.registry = { address: registryAddress(), verifiedCompanies: Number(await contract().count()) }; } catch { status.registry = null; }
  return status;
}

export async function anchorCompany(entry) {
  const tx = await contract(true).verifyCompany(entry.id, entry.company_name, entry.country, entry.sector, BigInt(entry.score), entry.dossier_hash);
  const receipt = await tx.wait();
  return { txHash: receipt.hash, blockNumber: receipt.blockNumber };
}

export async function readAnchor(id) {
  const r = await contract().getCompany(id);
  return { exists: r.exists, companyName: r.companyName, country: r.country, sector: r.sector, score: Number(r.score), dossierHash: r.dossierHash, verifiedAt: Number(r.verifiedAt) };
}
