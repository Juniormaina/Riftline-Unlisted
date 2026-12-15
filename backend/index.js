import './env.js';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { getChainStatus, anchorCompany, readAnchor } from './chain.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const COMPANIES = path.join(ROOT, 'data', 'processed', 'companies.json');
const REGISTRY = path.join(ROOT, 'data', 'verified', 'registry.json');
const DOSSIERS = path.join(ROOT, 'data', 'dossiers');
const PORT = process.env.PORT || 5000;

const readJson = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []);
const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());

/** State-changing endpoints need ADMIN_API_KEY; with no key set they are disabled. */
function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_API_KEY;
  if (!expected) return res.status(503).json({ error: 'ADMIN_API_KEY is not set; write endpoints are disabled' });
  const given = Buffer.from(req.get('x-api-key') ?? '');
  const want = Buffer.from(expected);
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) return res.status(401).json({ error: 'Invalid or missing x-api-key' });
  next();
}

const summary = (c) => ({ id: c.id, company_name: c.company_name, country: c.country, phase: c.phase, sector: c.sector, status: c.status, tier: c.tier, score: c.total_score });

app.get('/', (_req, res) => res.json({ ok: true, service: 'Riftline Unlisted API' }));

app.get('/api/companies', (req, res) => {
  let items = readJson(COMPANIES).map(summary);
  if (req.query.status) items = items.filter((c) => c.status === req.query.status);
  if (req.query.country) items = items.filter((c) => c.country.toLowerCase() === String(req.query.country).toLowerCase());
  res.json({ items });
});

app.get('/api/companies/:id', (req, res) => {
  const c = readJson(COMPANIES).find((x) => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  const file = path.join(DOSSIERS, `${path.basename(c.id)}.md`);
  res.json({ ...c, dossier_markdown: fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '' });
});

app.get('/api/registry', (_req, res) => res.json({ items: readJson(REGISTRY) }));

app.post('/api/pipeline/run', requireAdmin, (_req, res) => {
  const proc = spawn(process.execPath, [path.join(ROOT, 'scripts', 'run_pipeline.js')], { cwd: ROOT });
  let out = '', err = '';
  proc.stdout.on('data', (d) => (out += d));
  proc.stderr.on('data', (d) => (err += d));
  proc.on('close', (code) => (code === 0 ? res.json({ ok: true, output: out.slice(-2000), warnings: err.slice(-2000) }) : res.status(500).json({ error: err.slice(-2000) })));
});

app.get('/api/chain/status', async (_req, res) => {
  try { res.json(await getChainStatus()); } catch (e) { res.status(500).json({ error: e.message }); }
});

/** Anchors a Verified registry entry. The record comes from the pipeline output, never from the request. */
app.post('/api/chain/anchor/:id', requireAdmin, async (req, res) => {
  const entry = readJson(REGISTRY).find((x) => x.id === req.params.id);
  if (!entry) return res.status(404).json({ error: 'Not in the verified registry' });
  try { res.json({ ok: true, ...(await anchorCompany(entry)) }); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/chain/anchor/:id', async (req, res) => {
  try { res.json(await readAnchor(req.params.id)); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.listen(PORT, () => console.log(`Riftline API on http://localhost:${PORT}`));
