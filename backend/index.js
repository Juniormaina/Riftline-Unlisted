import './env.js';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import {
  getChainStatus,
  registerChampionOnChain,
  getChampionFromChain,
} from './chain.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REPO_ROOT = path.resolve(__dirname, '..');
const DATA_PROCESSED = path.join(REPO_ROOT, 'data', 'processed');
const PROFILES_DIR = path.join(REPO_ROOT, 'data', 'profiles');
const VERIFIED_DIR = path.join(REPO_ROOT, 'data', 'verified');
const PUBLIC_REGISTRY_PATH = path.join(VERIFIED_DIR, 'public_registry.json');
const SCORED_CANDIDATES_CSV = path.join(DATA_PROCESSED, 'scored_candidates.csv');

const app = express();
const PORT = 5000;

app.use(cors({
  origin: '*',
  credentials: true,
  methods: '*',
  allowedHeaders: '*'
}));

app.use(express.json());

// Pipeline runs and on-chain writes spend resources, so they need ADMIN_API_KEY.
function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_API_KEY;
  if (!expected) {
    return res.status(503).json({ error: 'ADMIN_API_KEY is not set; write endpoints are disabled' });
  }
  const given = Buffer.from(req.get('x-api-key') ?? '');
  const want = Buffer.from(expected);
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) {
    return res.status(401).json({ error: 'Invalid or missing x-api-key header' });
  }
  next();
}

function sha256Text(s) {
  return crypto.createHash('sha256').update(s, 'utf8').digest('hex');
}

function ensurePublicRegistry() {
  try {
    fs.mkdirSync(VERIFIED_DIR, { recursive: true });
    if (!fs.existsSync(PUBLIC_REGISTRY_PATH)) {
      fs.writeFileSync(PUBLIC_REGISTRY_PATH, '[]', 'utf8');
    }
    const content = fs.readFileSync(PUBLIC_REGISTRY_PATH, 'utf8');
    return JSON.parse(content);
  } catch (e) {
    fs.writeFileSync(PUBLIC_REGISTRY_PATH, '[]', 'utf8');
    return [];
  }
}

function writePublicRegistry(entries) {
  fs.mkdirSync(VERIFIED_DIR, { recursive: true });
  fs.writeFileSync(PUBLIC_REGISTRY_PATH, JSON.stringify(entries, null, 2), 'utf8');
}

function loadScoredCandidates() {
  if (!fs.existsSync(SCORED_CANDIDATES_CSV)) {
    throw { status: 404, message: `Missing ${SCORED_CANDIDATES_CSV}. Run POST /api/pipeline/run first.` };
  }

  const content = fs.readFileSync(SCORED_CANDIDATES_CSV, 'utf8');
  const lines = content.trim().split('\n');
  const headers = lines[0].split(',');
  
  const results = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    const row = {};
    headers.forEach((h, idx) => row[h.trim()] = values[idx] || '');
    
    const score = row.total_score;
    results.push({
      id: String(i - 1),
      business_id: String(row.business_id || i - 1),
      company_name: String(row.company_name || ''),
      sector: String(row.sector || ''),
      location: [row.city, row.county].filter(x => x?.trim()).join(', '),
      score: score && score === score ? parseFloat(score) : null,
      classification: row.classification,
      validation_status: row.validation_status
    });
  }
  return results;
}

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

function profilePathById(id, companyName) {
  const safeSlug = companyName.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'company';
  let p = path.join(PROFILES_DIR, `${safeSlug}.md`);
  if (fs.existsSync(p)) return p;
  
  const fallback = path.join(PROFILES_DIR, 'unknown.md');
  if (fs.existsSync(fallback)) return fallback;
  
  return null;
}

function parseProfileMarkdown(md) {
  const out = { profile_markdown: md };
  const m = md.match(/Hidden Champion Score:\s*([0-9]+)\/100\s*\(([^)]+)\)/);
  if (m) {
    out.score = parseInt(m[1], 10);
    out.classification = m[2].trim();
  }
  return out;
}

function updatePublicRegistryFromProfiles(candidates) {
  const entries = [];

  for (const c of candidates) {
    // Verify stage: only Qualified candidates are included in the public registry.
    // This keeps the registry as a trust-layer view, not a draft/working set.
    if (c.validation_status !== 'Qualified') continue;

    const profPath = profilePathById(c.id, c.company_name || '');
    if (!profPath || !fs.existsSync(profPath)) continue;

    const md = fs.readFileSync(profPath, 'utf8');
    const profileHash = sha256Text(md);

    entries.push({
      company: c.company_name,
      sector: c.sector,
      score: c.score,
      validation_status: c.validation_status,
      profile_hash: profileHash,
      timestamp: new Date().toISOString()
    });
  }

  entries.sort((a, b) => (-(a.score || 0) || 0) - (-(b.score || 0) || 0) || (a.company || '').localeCompare(b.company || ''));
  writePublicRegistry(entries);
}
app.get('/', (req, res) => {
  res.json({ ok: true, service: 'KHC-DE Backend (Node.js)', port: PORT });
});

app.get('/api/discover', (req, res) => {
  try {
    const candidates = loadScoredCandidates();
    res.json({ items: candidates });
  } catch (e) {
    res.status(e.status || 500).json({ detail: e.message || 'Internal error' });
  }
});

app.get('/api/profile/:id', (req, res) => {
  try {
    const candidates = loadScoredCandidates();
    const idx = parseInt(req.params.id, 10);
    
    if (isNaN(idx) || idx < 0 || idx >= candidates.length) {
      return res.status(404).json({ detail: 'Profile not found' });
    }
    
    const c = candidates[idx];
    const profPath = profilePathById(c.id, c.company_name || '');
    
    if (!profPath) {
      return res.status(404).json({ detail: 'Profile markdown not found' });
    }
    
    const md = fs.readFileSync(profPath, 'utf8');
    const parsed = parseProfileMarkdown(md);
    
    parsed.id = c.id;
    parsed.company = c.company_name;
    parsed.sector = c.sector;
    parsed.location = c.location;
    parsed.score = parsed.score ?? c.score;
    parsed.validation_status = c.validation_status;
    
    res.json(parsed);
  } catch (e) {
    res.status(e.status || 500).json({ detail: e.message || 'Internal error' });
  }
});

app.get('/api/registry', (req, res) => {
  try {
    const entries = ensurePublicRegistry();
    res.json({ items: entries });
  } catch (e) {
    res.status(500).json({ detail: e.message || 'Internal error' });
  }
});

app.post('/api/pipeline/run', requireAdmin, (req, res) => {
  const scriptPath = path.join(REPO_ROOT, 'scripts', 'run_pipeline.js');

  if (!fs.existsSync(scriptPath)) {
    return res.status(500).json({ detail: `Missing pipeline script at ${scriptPath}` });
  }

  const proc = spawn(process.execPath, [scriptPath], { cwd: REPO_ROOT });

  let stdout = '';
  let stderr = '';

  proc.stdout.on('data', data => { stdout += data.toString(); });
  proc.stderr.on('data', data => { stderr += data.toString(); });

  proc.on('close', code => {
    try {
      const candidates = loadScoredCandidates();
      updatePublicRegistryFromProfiles(candidates);
    } catch (e) {
      console.error('Failed to update registry:', e.message);
    }

    if (code !== 0) {
      return res.status(500).json({ detail: stderr.slice(-2000) });
    }

    res.json({
      ok: true,
      stdout: stdout.slice(-2000),
      stderr: stderr.slice(-2000),
    });
  });
});

// ---------------------------------------------------------------------------
// Chain endpoints — Avalanche Fuji
// ---------------------------------------------------------------------------

/** GET /api/chain/status — Fuji connectivity, block number, wallet, registry */
app.get('/api/chain/status', async (req, res) => {
  try {
    const status = await getChainStatus();
    res.json(status);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/**
 * POST /api/chain/register
 * Body: { businessId, companyName, sector, score, profileHash }
 * Calls KHCRegistry.verifyChampion() on Fuji and returns the tx hash.
 */
app.post('/api/chain/register', requireAdmin, async (req, res) => {
  const { businessId, companyName, sector, score, profileHash } = req.body ?? {};

  if (!businessId || !companyName || !sector || score == null || !profileHash) {
    return res.status(400).json({
      error: 'Required fields: businessId, companyName, sector, score, profileHash',
    });
  }

  try {
    const result = await registerChampionOnChain(businessId, companyName, sector, score, profileHash);
    res.json({ ok: true, ...result });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/**
 * GET /api/chain/champion/:businessId
 * Reads a champion record directly from the KHCRegistry on Fuji.
 */
app.get('/api/chain/champion/:businessId', async (req, res) => {
  try {
    const record = await getChampionFromChain(req.params.businessId);
    res.json(record);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Chain status:  GET  http://localhost:${PORT}/api/chain/status`);
  console.log(`Register:      POST http://localhost:${PORT}/api/chain/register`);
});
