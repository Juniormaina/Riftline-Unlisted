# TODO — Kenya Hidden Champions Discovery Engine (KHC-DE)

## Completed Documentation
- [x] Create `README.md` with full project architecture + how to run as a repeatable discovery engine
- [x] Create `Hidden Champion Definition.md` (inclusion/exclusion rules)
- [x] Create `SOP.md` (daily/weekly/monthly/quarterly operations)
- [x] Create `Sources.md` (Google Maps, directories, procurement, market ecosystems, associations, social, news)
- [x] Create `Scoring Model.md` (100-point rubric + sub-metrics)
- [x] Create `Database Schema.md` (tables/fields + dedupe strategy)
- [x] Create `Company Profile Template.md` (1-page profile structure)
- [x] Create `Validation Checklist.md` (existence, quality, exclusion)
- [x] Create `Founder Outreach.md` (message framework + outreach pipeline)
- [x] Create `Repeatable Pipeline SOP — Technical.md` (ETL outline + state machine + manual checkpoints)

## Week 1 — Discovery (200 companies)
- [x] Create data directory structure
- [x] Start Google Maps research (target 25/day)
- [x] Begin directory research
- [x] Collect procurement winners

## Week 2 — Enrichment (150 quality businesses)
- [x] Add years operating data
- [x] Capture reviews/testimonials  
- [x] Research branches/warehouses
- [ ] Verify ecosystem invisibility (TechCabal, VC funding, accelerators)
- [ ] Run full scoring updates for pending companies

## Week 3 — Validation (50 hidden champions)
- [x] Run exclusion checks (VC, accelerator, media)
- [x] Score top candidates
- [ ] Generate Top 50 list (need to discover ~40 more companies)

## Week 4 — Profiles & Outreach
- [ ] Create 10 detailed profiles
- [ ] Contact 10 founders

## Engineering Tasks (implemented next)

### Consistency work (approved plan)
- [ ] Implement checklist-driven validation gating in `scripts/run_pipeline.py` producing `Qualified / Needs Validation / Rejected` and `validation_notes`.
- [ ] Ensure `data/processed/scored_candidates.csv` includes/updates the columns used by the backend/UI.
- [ ] Update `backend/main.py` to propagate `validation_status` consistently to `/api/discover` and `/api/profile/{id}`.
- [ ] Update `backend/main.py` registry writer + `/api/registry` to reflect `validation_status` (and show only Qualified as “Verified”).
- [ ] Update `frontend/src/app/registry/page.tsx` to show validation/verified status based on API data.

### Alignment follow-ups
- [ ] Reconcile any remaining mismatches between `Scoring Model.md` and code thresholds.

## Stage 1 Demo (frontend UI for judges)
- [ ] Create `frontend/` Next.js app
- [ ] Add pages: `/` `/discover` `/profile` `/registry`
- [ ] Add API route: run `python3 scripts/run_pipeline.py`
- [ ] Wire UI to display:
  - `data/processed/scored_candidates.csv`
  - `data/profiles/*.md` content
- [ ] Add registry view using CSV classification + validation_status

