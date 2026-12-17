import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { evaluate, longevityScore, lowVisibilityScore } from '../scripts/scoring.js';
import { run } from '../scripts/run_pipeline.js';

const out = mkdtempSync(join(tmpdir(), 'riftline-'));
const result = run({ leadsPath: new URL('./fixtures/leads.csv', import.meta.url).pathname, outDir: out, year: 2026, checksDir: new URL('./fixtures/checks', import.meta.url).pathname });
const by = (n) => result.companies.find((c) => c.company_name === n);

test('fully evidenced independent company is verified', () => {
  assert.equal(by('Fixture Good Ltd').status, 'Verified');
  assert.ok(['Tier 1', 'Tier 2'].includes(by('Fixture Good Ltd').tier));
});

test('listed company is excluded whatever its score', () => {
  const c = by('Fixture Listed Plc');
  assert.equal(c.status, 'Excluded');
  assert.ok(c.total_score >= 70, 'score alone would have passed');
});

test('unchecked flags and missing sources block verification', () => {
  const c = by('Fixture Thin Ltd');
  assert.equal(c.status, 'Needs evidence');
  assert.ok(c.open_items.some((x) => x.includes('ownership source')));
});

test('companies under five years are not verified', () => {
  assert.equal(by('Fixture Young Ltd').status, 'Needs evidence');
});

test('duplicates are dropped and reported', () => {
  assert.equal(result.companies.filter((c) => c.company_name === 'Fixture Good Ltd').length, 1);
  assert.ok(result.warnings.some((w) => w.startsWith('duplicate dropped')));
});

test('registry holds only verified companies, with a dossier hash', () => {
  assert.deepEqual(result.registry.map((r) => r.company_name).sort(), ['Fixture Clear Ltd', 'Fixture Good Ltd']);
  const dossier = readFileSync(join(out, 'dossiers', 'ke-fixture-good-ltd.md'), 'utf8');
  assert.match(dossier, /Founding year/);
  assert.equal(readdirSync(join(out, 'dossiers')).length, 7);
});

test('a lead matching the exchange list is excluded, even with a different spelling', () => {
  const c = by('FIXTURE LISTED PLC (Kenya)');
  assert.equal(c.listed, 'yes');
  assert.equal(c.status, 'Excluded');
});

test('a lead in a PE portfolio list is excluded', () => {
  const c = by('Fixture Backed Limited');
  assert.equal(c.pe_vc_backed, 'yes');
  assert.equal(c.status, 'Excluded');
  assert.match(readFileSync(join(out, 'dossiers', 'ke-fixture-backed-limited.md'), 'utf8'), /central check, pe_vc_backed/);
});

test('no match on the exchange list sets listed to no, but never clears other flags', () => {
  const c = by('Fixture Clear Ltd');
  assert.equal(c.listed, 'no');
  assert.equal(c.pe_vc_backed, 'no');
  assert.equal(c.status, 'Verified');
  const uganda = by('Fixture Young Ltd');
  assert.equal(uganda.listed, 'no', 'flag came from the fixture row, no Uganda list exists');
});

test('scoring helpers', () => {
  assert.equal(longevityScore(30), 20);
  assert.equal(longevityScore(4), 0);
  assert.equal(lowVisibilityScore('no', 'unknown'), 10);
  assert.equal(evaluate({ ...by('Fixture Good Ltd'), pe_vc_backed: 'yes' }).status, 'Excluded');
});
