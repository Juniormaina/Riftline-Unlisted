/**
 * Riftline scoring. Two steps:
 *   1. gate()  - hard exclusions and evidence requirements. Scores never override these.
 *   2. score() - 0-100 from five verifiable components (20 each).
 * No component uses review sites or self-reported popularity.
 */

export const TRI = ['yes', 'no', 'unknown'];

/** Ownership and visibility flags. 'yes' excludes; 'unknown' blocks verification. */
export const GATE_FLAGS = [
  ['listed', 'listed on a stock exchange'],
  ['multinational_owned', 'owned by a multinational'],
  ['pe_vc_backed', 'private-equity or venture backed'],
  ['state_owned', 'state owned'],
  ['accelerator_alumni', 'accelerator alumnus or startup-competition regular'],
  ['startup_media', 'regular startup-media coverage'],
];

export function longevityScore(years) {
  if (years == null) return 0;
  if (years >= 25) return 20;
  if (years >= 15) return 16;
  if (years >= 10) return 12;
  if (years >= 5) return 8;
  return 0;
}

/** Named institutional customers or contracts, each backed by a source. */
export function customerDepthScore(namedCustomers) {
  return Math.min(Math.max(namedCustomers, 0) * 4, 20);
}

const STAFF_POINTS = { '<10': 0, '10-49': 2, '50-249': 5, '250+': 8 };
export function footprintScore(sites, staffBand) {
  return Math.min(Math.min(Math.max(sites, 0) * 3, 12) + (STAFF_POINTS[staffBand] ?? 0), 20);
}

export function growthScore(expansions, exports, distribution) {
  const reach = { local: 0, regional: 2, national: 4, export: 4 }[distribution] ?? 0;
  return Math.min(Math.min(Math.max(expansions, 0) * 4, 12) + (exports ? 4 : 0) + reach, 20);
}

/** 20 only when low visibility is evidenced; unknown earns half. */
export function lowVisibilityScore(startupMedia, accelerator) {
  if (startupMedia === 'yes' || accelerator === 'yes') return 0;
  if (startupMedia === 'no' && accelerator === 'no') return 20;
  return 10;
}

const isUrl = (s) => /^https?:\/\/[^\s]+\.[^\s]+/i.test(String(s ?? '').trim());

/**
 * @returns {{ status: 'Excluded'|'Needs evidence'|'Eligible', reasons: string[] }}
 */
export function gate(c) {
  const excluded = GATE_FLAGS.filter(([k]) => c[k] === 'yes').map(([, why]) => why);
  if (excluded.length) return { status: 'Excluded', reasons: excluded };

  const missing = [];
  for (const [k, why] of GATE_FLAGS) if (c[k] !== 'no') missing.push(`${why}: not yet checked`);
  if (!isUrl(c.founded_evidence_url)) missing.push('founding-year source missing');
  if (!isUrl(c.ownership_evidence_url)) missing.push('ownership source missing');
  if (c.founded_year == null) missing.push('founding year missing');
  if (c.founded_year != null && c.years_operating < 5) missing.push('under 5 years operating');
  if (c.named_customers < 1) missing.push('no named institutional customer');
  return missing.length ? { status: 'Needs evidence', reasons: missing } : { status: 'Eligible', reasons: [] };
}

export const THRESHOLD = 70;

export function score(c) {
  const parts = {
    longevity: longevityScore(c.years_operating),
    customer_depth: customerDepthScore(c.named_customers),
    footprint: footprintScore(c.sites, c.staff_band),
    growth: growthScore(c.expansions, c.exports === 'yes', c.distribution),
    low_visibility: lowVisibilityScore(c.startup_media, c.accelerator_alumni),
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  return { ...parts, total };
}

/** Full decision for one normalised lead. */
export function evaluate(c) {
  const g = gate(c);
  const s = score(c);
  let status = g.status;
  if (status === 'Eligible') status = s.total >= THRESHOLD ? 'Verified' : 'Below threshold';
  const tier = status === 'Verified' ? (s.total >= 85 ? 'Tier 1' : 'Tier 2') : '';
  return { status, tier, reasons: g.reasons, scores: s };
}
