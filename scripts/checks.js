/**
 * Central ownership checks. Lists live in data/checks/ (see the README there).
 * A match sets a flag to 'yes'. For `listed` only, no match against a current
 * country list sets 'no'. Portfolio lists are never complete, so they only ever add 'yes'.
 */
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { parse } from 'csv-parse/sync';

const SUFFIXES = new Set(['ltd', 'limited', 'plc', 'llc', 'inc', 'company', 'co', 'group', 'holdings', 'holding', 'k']);

export function normaliseName(name) {
  const tokens = String(name ?? '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((t) => t && !SUFFIXES.has(t));
  return tokens.join(' ');
}

function readList(file, nameColumn) {
  if (!existsSync(file)) return null;
  const rows = parse(readFileSync(file, 'utf8'), { columns: true, skip_empty_lines: true, trim: true });
  return new Map(rows.map((r) => [normaliseName(r[nameColumn]), r]));
}

export function loadChecks(checksDir) {
  const cache = new Map();
  return (country) => {
    const c = country.toLowerCase().replace(/[^a-z]+/g, '_');
    if (!cache.has(c)) {
      cache.set(c, {
        listed: readList(join(checksDir, `listed_${c}.csv`), 'name'),
        pe: readList(join(checksDir, `pe_vc_${c}.csv`), 'investee'),
      });
    }
    return cache.get(c);
  };
}

/** Mutates the normalised company and records what was checked in `c.checks`. */
export function applyChecks(c, lists) {
  c.checks = [];
  const key = normaliseName(c.company_name);
  if (lists.listed) {
    const hit = lists.listed.get(key);
    if (hit) { c.listed = 'yes'; c.checks.push(`listed: matches exchange list entry "${hit.name}" (${hit.source})`); }
    else if (c.listed === 'unknown') { c.listed = 'no'; c.checks.push('listed: not on the exchange list in data/checks (name match only; subsidiaries of listed groups need a manual check)'); }
  }
  if (lists.pe) {
    const hit = lists.pe.get(key);
    if (hit) { c.pe_vc_backed = 'yes'; c.checks.push(`pe_vc_backed: matches "${hit.investee}" backed by ${hit.investor} (${hit.source_url.split(' ; ')[0]})`); }
  }
  return c;
}
