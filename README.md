# Kenya Hidden Champions Discovery Engine (KHC-DE)

## What this is
**KHC-DE** is a repeatable business intelligence + field-research system that continuously discovers **exceptional Kenyan businesses** that are operationally strong but **invisible to the startup ecosystem**.

It is designed to help you keep finding hundreds of companies over time—not just "top 50 once".

> **Stack:** Node.js ≥ 22 · Express · Next.js 16 · Solidity (Avalanche)

---

## Core idea
Ecosystems over-index on venture-backed, LinkedIn-visible, media-frequent companies. Meanwhile, thousands of resilient businesses quietly:
- serve institutional customers,
- maintain quality for years,
- expand operations slowly,
- and build trust through outcomes.

KHC-DE finds those businesses using a **funnel pipeline**:
1) source collection → 2) normalization & de-duplication → 3) enrichment → 4) scoring → 5) validation → 6) profiling → 7) outreach.

---

## Hidden Champion definition (high level)
**Must satisfy all required criteria:**
- Kenya founded or Kenya-based operations
- operating for 5+ years (exceptions allowed)
- strong customer trust signals
- no major startup-ecosystem visibility

**Must be excluded if any exclusion criteria apply:**
- raised venture capital
- frequently featured by TechCabal / Disrupt Africa / TechCrunch / etc.
- accelerator alumni
- startup competition regulars
- heavy LinkedIn presence
- AI / fintech / Web3 startup categorization

(See: `Hidden Champion Definition.md`)

---

## Deliverables (docs in this repo)
- `Hidden Champion Definition.md`
- `SOP.md`
- `Sources.md`
- `Scoring Model.md`
- `Database Schema.md`
- `Company Profile Template.md`
- `Validation Checklist.md`
- `Founder Outreach.md`
- `Repeatable Pipeline SOP — Technical.md`
- `TODO.md` — live task tracker

---

## Scoring model (100 points)
A Hidden Champion score is computed from:
- Longevity (20)
- Customer Trust (20)
- Operational Footprint (20)
- Growth Signals (20)
- Ecosystem Invisibility (20)

(See: `Scoring Model.md` and `scripts/scoring_calculator.js`)

---

## Data model (recommended)
Use Airtable/Notion/Google Sheets for speed, or PostgreSQL for scale.

(See: `Database Schema.md`)

---

## How discovery runs (repeatable loop)
- **Daily:** collect + enrich + de-dup + lightly score
- **Weekly:** deeper scoring + validate top candidates + draft profiles
- **Monthly:** publish top 50 + contact top 10 founders
- **Quarterly:** refresh sources + re-score + expand sectors/regions

(See: `SOP.md`)

---

## Important constraint
KHC-DE is not a "scrape everything" system.
It's an **evidence-driven discovery engine** with explicit validation gates.

---

## Folder structure (actual)
```text
Kenya-Hidden-Champions/
├── README.md
├── TODO.md
├── LICENSE
├── .gitignore
├── package.json                  # monorepo root — pipeline dependencies
├── package-lock.json
├── .env                          # local secrets (not committed)
├── env.example                   # env var template (commit-safe)
│
├── Hidden Champion Definition.md
├── SOP.md
├── Sources.md
├── Scoring Model.md
├── Database Schema.md
├── Company Profile Template.md
├── Validation Checklist.md
├── Founder Outreach.md
├── Repeatable Pipeline SOP — Technical.md
│
├── data/
│   ├── raw/                      # raw_discoveries.csv (pipeline input)
│   ├── processed/                # scored_candidates.csv (pipeline output)
│   ├── validated/
│   ├── verified/                 # public_registry.json (written by backend)
│   ├── profiles/                 # per-company .md profiles (generated)
│   ├── research/
│   ├── google_maps/
│   ├── directories/
│   ├── government/
│   ├── news/
│   └── social/
│
├── scripts/
│   ├── run_pipeline.js           # main ETL: load → score → validate → profile
│   ├── scoring_calculator.js     # 100-point scoring logic (ESM module)
│   ├── daily_discovery.js        # CLI helper for daily discovery sessions
│   ├── scrapers/                 # (stubs — to be implemented)
│   ├── cleaners/                 # (stubs — to be implemented)
│   ├── scoring/                  # (stubs — to be implemented)
│   ├── profiling/                # (stubs — to be implemented)
│   └── outreach/
│       ├── outreach_queue.md
│       └── outreach_template.md
│
├── backend/
│   ├── index.js                  # Express API server (port 5000)
│   ├── package.json
│   └── node_modules/
│
├── frontend/
│   ├── src/app/
│   │   ├── page.tsx              # Home / landing
│   │   ├── discover/             # /discover — candidate cards
│   │   ├── profile/              # /profile/[id] — company detail
│   │   ├── registry/             # /registry — verified companies
│   │   └── pipeline-run/         # /pipeline-run — trigger pipeline
│   ├── next.config.ts
│   ├── package.json
│   └── node_modules/
│
└── contracts/
    ├── KHCRegistry.sol           # on-chain company registry
    ├── Escrow.sol                # payment escrow
    ├── PaymentSplitter.sol       # revenue split
    └── MockUSDC.sol              # test ERC-20 token
```

---

## Quick start

### Prerequisites
- **Node.js ≥ 22** — download from [nodejs.org](https://nodejs.org)

### 1. Environment variables
Copy `env.example` to `.env` and fill in your keys:
```bash
copy env.example .env
```
| Variable | Purpose |
|---|---|
| `RPC_URL` | Avalanche (or EVM) RPC endpoint for contract interactions |
| `ADMIN_API_KEY` | Required to call the `POST` endpoints (sent as `x-api-key`) |
| `PRIVATE_KEY` | Wallet private key for contract deployment / transactions |
| `DARAJA-CONSUMER_KEY` | Safaricom Daraja API consumer key (M-Pesa) |
| `DARAJA-CONSUMER_SECRET` | Safaricom Daraja API consumer secret |

### 2. Install root dependencies (pipeline scripts)
```bash
npm install
```

### 3. Run the pipeline
Place raw data in `data/raw/raw_discoveries.csv` (see `Database Schema.md` for column spec), then:
```bash
node scripts/run_pipeline.js
# or via npm script:
npm run pipeline
```
Outputs:
- `data/processed/scored_candidates.csv` — scored + validated rows
- `data/profiles/<company-slug>.md` — one profile per company

### 4. Start the backend API
```bash
cd backend
npm install
npm run dev        # nodemon (auto-reload)
# or for production:
npm start
```
Server starts on **http://localhost:5000**.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/discover` | List all scored candidates |
| `GET` | `/api/profile/{id}` | Get company profile by row id |
| `GET` | `/api/registry` | Get verified public registry |
| `POST` | `/api/pipeline/run` | Trigger full pipeline run |

### 5. Start the frontend
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 6. Daily discovery sessions
```bash
node scripts/daily_discovery.js "packaging manufacturer kenya"
# or:
npm run daily -- "packaging manufacturer kenya"
```

### 7. Smart contracts
Contracts live in `contracts/`. Deploy using Hardhat or Foundry against the RPC in your `.env`.

---

## Next steps
1. Define the Hidden Champion rules precisely.
2. Create the scoring rubric + evidence requirements.
3. Implement the pipeline state machine (even if manual at first).
4. Start building a growing dataset with strict deduping.

(See `TODO.md` for the live task tracker.)
