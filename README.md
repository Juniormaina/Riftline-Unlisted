# Riftline Unlisted

Verified intelligence on **unlisted African businesses**: independent, profitable operators that sit outside public markets, multinational groups and PE or venture portfolios. Built for US and European investors, family offices, DFIs and cross-border deal scouts.

Progress and phase plan: [`progress.md`](progress.md).

## What "unlisted" means here
A company qualifies only if it is evidenced to be **none** of the following:

- listed on any stock exchange
- owned by a multinational
- private-equity or venture-capital backed
- state owned
- an accelerator alumnus, startup-competition regular, or regular startup-media subject

It must also be Africa-based, operating **5+ years**, and have at least one named institutional customer. "Unknown" is never a pass: unchecked means not verified. Full rules in [`docs/Definition.md`](docs/Definition.md).

## How Riftline differs from what already exists
| Existing approach | Gap | Riftline |
|---|---|---|
| Self-nominated rankings and awards | Companies that enter are the ones already seeking visibility; entry is the filter | Researched from registries and filings; companies never apply or pay |
| Showcase and membership networks | Promote members; no published evidence or ownership test | Every claim links to a source; ownership independence is a hard gate |
| Paid data and credit-report platforms | Broad coverage, opaque scoring, no independence check | Open scoring model, plain-text dossiers, ownership and listing status checked per company |
| Business directories | Self-listed, unverified, popularity-driven | No reviews or popularity signals used anywhere in scoring |

Three things are built in that none of the above offer:

1. **A hard unlisted gate.** Listed, multinational, PE/VC or state-owned companies are excluded regardless of score. A strong score cannot buy a way in.
2. **Evidence or nothing.** `Verified` requires a founding-year source, an ownership source and a named customer. The pipeline refuses to promote anything less.
3. **Tamper-evident dossiers.** Each verified dossier is hashed (SHA-256) and the hash can be anchored on Avalanche, so an investor can confirm the document in front of them is the one that passed verification.

## Pipeline
`data/raw/leads.csv` → normalise and de-duplicate → gate → score → dossier → registry

```bash
nvm use                      # Node 22
npm install
npm test                     # pipeline tests + contract tests
npm run pipeline             # or: npm run pipeline -- --phase 1
npm run backend              # API on :5000
npm run frontend             # UI on :3000
```

Copy `env.example` to `.env`. Set `ADMIN_API_KEY` before using the write endpoints. Contract deployment: `npm run deploy:fuji`.

## Layout
```
docs/        definition, scoring, validation checklist, sources, schema, dossier template, outreach
scripts/     scoring.js, run_pipeline.js, deploy.cjs
contracts/   RiftlineRegistry.sol
backend/     Express API
frontend/    Next.js UI
data/        raw/leads.csv in; processed, dossiers, verified out
test/        pipeline and contract tests
```

## Principles
- No pay-to-play, no self-nomination.
- No claim without a link.
- Scores explain; gates decide.
