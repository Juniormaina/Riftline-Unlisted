#!/usr/bin/env node
/**
 * Pipeline: data/raw/leads.csv -> data/processed + data/dossiers + data/verified
 *   node scripts/run_pipeline.js [--phase 1]
 * Duplicate leads are dropped. Only fully evidenced companies reach 'Verified'.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'fs';
import { createHash } from 'crypto';
import { resolve, join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';
import { evaluate, GATE_FLAGS, TRI } from './scoring.js';
import { loadChecks, applyChecks } from './checks.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LEADS = process.env.LEADS_CSV || join(ROOT, 'data', 'raw', 'leads.csv');
const OUT = process.env.OUT_DIR || join(ROOT, 'data');
const CHECKS = process.env.CHECKS_DIR || join(ROOT, 'data', 'checks');

const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const int = (x, d = 0) => { const n = parseInt(String(x ?? '').replace(/[^0-9]/g, ''), 10); return Number.isNaN(n) ? d : n; };
const tri = (x) => { const v = String(x ?? '').trim().toLowerCase(); return TRI.includes(v) ? v : 'unknown'; };
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'company';
const domain = (u) => String(u ?? '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
const CODES = { kenya: 'ke', uganda: 'ug', tanzania: 'tz', rwanda: 'rw', ethiopia: 'et', zambia: 'zm', nigeria: 'ng', ghana: 'gh', 'south africa': 'za', egypt: 'eg', morocco: 'ma' };

export function normalise(row, year = new Date().getUTCFullYear()) {
  const founded = int(row.founded_year, null);
  const c = {
    company_name: (row.company_name ?? '').trim(),
    country: (row.country ?? '').trim(),
    phase: int(row.phase, null),
    sector: (row.sector ?? '').trim(),
    city: (row.city ?? '').trim(),
    region: (row.region ?? '').trim(),
    website: (row.website ?? '').trim(),
    founded_year: founded,
    years_operating: founded ? Math.max(year - founded, 0) : null,
    founded_evidence_url: (row.founded_evidence_url ?? '').trim(),
    ownership_evidence_url: (row.ownership_evidence_url ?? '').trim(),
    ownership_summary: (row.ownership_summary ?? '').trim(),
    named_customers: int(row.named_customers),
    sites: int(row.sites),
    staff_band: (row.staff_band ?? '').trim(),
    distribution: (row.distribution ?? 'local').trim().toLowerCase() || 'local',
    expansions: int(row.expansions),
    exports: tri(row.exports) === 'yes' ? 'yes' : 'no',
    evidence_urls: String(row.evidence_urls ?? '').split(';').map((u) => u.trim()).filter(Boolean),
    retrieved_date: (row.retrieved_date ?? '').trim(),
    notes: (row.notes ?? '').trim(),
  };
  for (const [k] of GATE_FLAGS) c[k] = tri(row[k]);
  const code = CODES[c.country.toLowerCase()] ?? 'xx';
  c.id = `${code}-${slug(c.company_name)}`;
  return c;
}

export function dossier(c, r) {
  const L = (label, v) => `- **${label}:** ${v || 'not established'}`;
  const checks = GATE_FLAGS.map(([k, why]) => `- ${why}: ${c[k]}`);
  return [
    `# ${c.company_name}`, '',
    L('Country', c.country), L('Sector', c.sector), L('Base', [c.city, c.region].filter(Boolean).join(', ')),
    L('Founded', c.founded_year), L('Website', c.website), '',
    '## Ownership', c.ownership_summary || '_No ownership summary recorded._', '',
    '### Unlisted checks', ...checks, ...(c.checks ?? []).map((x) => `- central check, ${x}`), '',
    '## Scale and customers',
    L('Named institutional customers', c.named_customers || ''), L('Sites', c.sites || ''), L('Staff band', c.staff_band),
    L('Distribution', c.distribution), L('Exports', c.exports), L('Expansions in last 5 years', c.expansions || ''), '',
    '## Score',
    `**${r.scores.total}/100** (${r.status}${r.tier ? `, ${r.tier}` : ''})`,
    `- Longevity ${r.scores.longevity}/20`, `- Customer depth ${r.scores.customer_depth}/20`, `- Footprint ${r.scores.footprint}/20`,
    `- Growth ${r.scores.growth}/20`, `- Low visibility ${r.scores.low_visibility}/20`, '',
    '## Open items', ...(r.reasons.length ? r.reasons.map((x) => `- ${x}`) : ['- none']), '',
    '## Sources', L('Founding year', c.founded_evidence_url), L('Ownership', c.ownership_evidence_url),
    ...c.evidence_urls.map((u) => `- ${u}`), L('Sources retrieved', c.retrieved_date), '',
    c.notes ? `## Notes\n${c.notes}\n` : '',
  ].join('\n').trimEnd() + '\n';
}

export function run({ leadsPath = LEADS, outDir = OUT, checksDir = CHECKS, phase = null, year } = {}) {
  const listsFor = loadChecks(checksDir);
  const rows = existsSync(leadsPath) ? parse(readFileSync(leadsPath, 'utf8'), { columns: true, skip_empty_lines: true, trim: true, relax_column_count: true }) : [];
  const seen = new Map();
  const warnings = [];
  const companies = [];

  for (const row of rows) {
    const c = normalise(row, year);
    if (c.country) applyChecks(c, listsFor(c.country));
    if (!c.company_name || !c.country) { warnings.push(`skipped row without name/country: ${JSON.stringify(row).slice(0, 60)}`); continue; }
    if (phase && c.phase !== phase) continue;
    const keys = [c.id, domain(c.website) && `d:${domain(c.website)}`].filter(Boolean);
    const dup = keys.find((k) => seen.has(k));
    if (dup) { warnings.push(`duplicate dropped: ${c.company_name} (matches ${seen.get(dup)})`); continue; }
    keys.forEach((k) => seen.set(k, c.company_name));
    companies.push(c);
  }

  const dossiersDir = join(outDir, 'dossiers');
  mkdirSync(dossiersDir, { recursive: true });
  mkdirSync(join(outDir, 'processed'), { recursive: true });
  mkdirSync(join(outDir, 'verified'), { recursive: true });
  for (const f of readdirSync(dossiersDir)) if (f.endsWith('.md')) rmSync(join(dossiersDir, f));

  const out = [];
  const registry = [];
  for (const c of companies) {
    const r = evaluate(c);
    const md = dossier(c, r);
    writeFileSync(join(dossiersDir, `${c.id}.md`), md, 'utf8');
    const rec = { ...c, status: r.status, tier: r.tier, total_score: r.scores.total, scores: r.scores, open_items: r.reasons, dossier_hash: sha256(md) };
    out.push(rec);
    if (r.status === 'Verified') registry.push({ id: c.id, company_name: c.company_name, country: c.country, sector: c.sector, score: r.scores.total, tier: r.tier, dossier_hash: rec.dossier_hash });
  }
  registry.sort((a, b) => b.score - a.score || a.company_name.localeCompare(b.company_name));

  writeFileSync(join(outDir, 'processed', 'companies.json'), JSON.stringify(out, null, 2));
  writeFileSync(join(outDir, 'processed', 'companies.csv'), stringify(out.map((o) => ({
    id: o.id, company_name: o.company_name, country: o.country, phase: o.phase, sector: o.sector, status: o.status, tier: o.tier,
    total_score: o.total_score, ...o.scores, open_items: o.open_items.join(' | '),
  })), { header: true }));
  writeFileSync(join(outDir, 'verified', 'registry.json'), JSON.stringify(registry, null, 2));
  return { companies: out, registry, warnings };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--phase');
  const { companies, registry, warnings } = run({ phase: i > -1 ? int(process.argv[i + 1], null) : null });
  warnings.forEach((w) => console.warn('warn:', w));
  const by = (s) => companies.filter((c) => c.status === s).length;
  console.log(`${companies.length} leads | ${registry.length} verified | ${by('Needs evidence')} need evidence | ${by('Below threshold')} below threshold | ${by('Excluded')} excluded`);
}
