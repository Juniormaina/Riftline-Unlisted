#!/usr/bin/env node
/**
 * KHC-DE Daily Discovery CLI
 * Cross-platform replacement for daily_discovery.sh
 *
 * Usage:
 *   node scripts/daily_discovery.js "packaging manufacturer kenya"
 */

import { appendFileSync, mkdirSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);
const REPO_ROOT  = resolve(__dirname, '..');

const query = process.argv[2];

if (!query) {
  console.error('Usage: node scripts/daily_discovery.js "search query"');
  process.exit(1);
}

// Simple sector heuristic (mirrors the bash script)
function detectSector(q) {
  const lower = q.toLowerCase();
  if (lower.includes('manufactur'))                          return 'Manufacturing';
  if (lower.includes('logistics') || lower.includes('transport')) return 'Logistics';
  if (lower.includes('hospital')  || lower.includes('medical'))   return 'Healthcare';
  if (lower.includes('school')    || lower.includes('education'))  return 'Education';
  if (lower.includes('agro')      || lower.includes('feed') || lower.includes('seed')) return 'Agriculture';
  return 'Unknown';
}

const sector = detectSector(query);
const date   = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

console.log(`=== Daily Discovery: ${date} ===`);
console.log(`Query:  ${query}`);
console.log(`Sector: ${sector}`);
console.log('');
console.log('Next steps:');
console.log('  1. Run Google Maps search for:', query);
console.log('  2. Record findings in:        data/raw/raw_discoveries.csv');
console.log('  3. Add evidence URLs from each discovery');
console.log('');
console.log('Tracking query in discovery log...');

// Append to discovery tracker CSV
const trackerDir  = join(REPO_ROOT, 'data', 'research');
const trackerPath = join(trackerDir, 'discovery_tracker.csv');

mkdirSync(trackerDir, { recursive: true });
appendFileSync(
  trackerPath,
  `${date},"${query.replace(/"/g, '""')}",0,,,${sector},Session started\n`,
  'utf8'
);

console.log('Discovery session logged. Happy hunting!');
