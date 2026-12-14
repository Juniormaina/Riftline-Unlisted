# Riftline Unlisted 

**Riftline Unlisted** is a business intelligence and field-verification engine that discovers steady, profitable, off-market African businesses operating quietly outside startup hype.

Designed for **US and European investors**—including private equity firms, family offices, development finance institutions (DFIs), and cross-border deal scouts—the system surfaces high-conviction, real-economy companies that rarely appear on Crunchbase, PitchBook, or demo-day lists.

> **Stack:** Node.js ≥ 22 · Express · Next.js 16 · Solidity (Avalanche)

---

## Why Riftline Unlisted

Cross-border capital in East Africa often over-indexes on venture-backed, media-visible tech startups while overlooking durable operators with multi-year cash flow and institutional customer trust.

Riftline Unlisted focuses on businesses that:
- Serve institutional, commercial, or industrial customers
- Maintain consistent quality and operating history over years
- Scale through disciplined execution rather than hype
- Build defensible trust through real-world outcomes

---

## Discovery & Verification Funnel

It runs a repeatable 7-stage pipeline to turn raw market signals into vetted profiles:

1. **Source Collection** — Gather leads from registries, directories, trade/industry signals, and ground research
2. **Normalization & De-Duplication** — Standardize entities and merge duplicate records
3. **Enrichment** — Append operational, sector, scale, and footprint context
4. **Scoring** — Evaluate candidates against the repository's structured scoring framework
5. **Validation** — Verify claims and operational signals through a strict validation checklist
6. **Profiling** — Compile standardized company dossiers for investor review
7. **Outreach** — Structure founder and stakeholder engagement

---

##  Criteria (High Level)

### Must Satisfy (Required)
- Africa-founded or Africa-based operations
- Operating for **5+ years** (exceptions documented where warranted)
- Strong customer trust and operational durability signals
- Low or no mainstream startup-ecosystem visibility

### Must Exclude (Disqualifiers)
- Venture capital–backed companies
- Frequent coverage in startup/tech media (e.g., TechCabal, Disrupt Africa, TechCrunch)
- Accelerator alumni or regular startup competition entrants
- Heavy LinkedIn/PR startup-style positioning
- Categorized primarily as a venture AI, fintech, or Web3 startup

See [`Hidden Champion Definition.md`](Hidden%20Champion%20Definition.md) for full inclusion and exclusion rules.

---

## Repository Structure & Key Docs

- [`Hidden Champion Definition.md`](Hidden%20Champion%20Definition.md) — Target profile, inclusion rules, and exclusion criteria
- [`Scoring Model.md`](Scoring%20Model.md) — Candidate scoring methodology
- [`Validation Checklist.md`](Validation%20Checklist.md) — Verification gates and evidence checks
- [`Company Profile Template.md`](Company%20Profile%20Template.md) — Standardized output template for vetted businesses
- [`Founder Outreach.md`](Founder%20Outreach.md) — Outreach framework and messaging
- [`SOP.md`](SOP.md) & [`Repeatable Pipeline SOP — Technical.md`](Repeatable%20Pipeline%20SOP%20—%20Technical.md) — Operational and technical runbooks
- [`Sources.md`](Sources.md) & [`Database Schema.md`](Database%20Schema.md) — Data sources and schema definitions
- `backend/`, `contracts/`, `frontend/`, `scripts/`, `test/`, `data/` — Application code, smart contracts, UI, scripts, tests, and datasets
