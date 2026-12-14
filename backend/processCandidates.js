const fs = require('fs');
const path = require('path');

const REPO_ROOT = process.cwd();
const PROFILES_DIR = path.join(REPO_ROOT, 'data', 'profiles');
const SCORED_CANDIDATES_CSV = path.join(REPO_ROOT, 'data', 'processed', 'scored_candidates.csv');

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function profilePathById(companyName) {
  const safeSlug = (companyName || '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase() || 'company';
  const p = path.join(PROFILES_DIR, `${safeSlug}.md`);
  if (fs.existsSync(p)) return p;
  const fallback = path.join(PROFILES_DIR, 'unknown.md');
  if (fs.existsSync(fallback)) return fallback;
  return null;
}

const content = fs.readFileSync(SCORED_CANDIDATES_CSV, 'utf8');
const lines = content.trim().split('\n');
const headers = lines[0].split(',');
let count = 0;

for (let i = 1; i < lines.length; i++) {
  const values = parseCsvLine(lines[i]);
  const row = {};
  headers.forEach((h, idx) => (row[h.trim()] = values[idx] || ''));
  if (row.validation_status !== 'Qualified') continue;
  count++;
  const company = row.company_name;
  const p = profilePathById(company);
  console.log('Qualified', company, '->', p, 'exists', p && fs.existsSync(p));
}

console.log('Qualified count', count);
