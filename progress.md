# Progress

Last updated: 2026-12-15

## Status
| Phase | Scope | Target verified | Verified | Status |
|---|---|---|---|---|
| 1 | Kenya | 50 | 0 | In progress (4 leads, 0 verified) |
| 2 | Uganda, Tanzania | 50 | 0 | Not started |
| 3 | Rwanda, Ethiopia, Zambia | 40 | 0 | Not started |
| 4 | Nigeria, Ghana, Côte d'Ivoire | 50 | 0 | Not started |
| 5 | South Africa, Egypt, Morocco | 50 | 0 | Not started |

Phases 2 onward are a proposed order and can be reshuffled once Phase 1 shows how long verification takes per company.

## Phase 1: Kenya
**Exit criteria:** 50 companies at `Verified`, at least 10 outside Nairobi and Kiambu, no more than 8 in any one sector, all dossiers hashed in `data/verified/registry.json`.

### Done
- [x] Project set up: pipeline, gate and scoring, dossiers, registry, API, UI, registry contract
- [x] Pipeline and contract tests passing
- [x] Earlier unverified candidates removed; none are carried over

### Learned from the first sweep (food and agro, 2026-12-17)
- Finding candidates is easy; verifying them is the bottleneck. Four leads found, none verifiable yet: no named institutional customer was found for any, and the six ownership checks were not run.
- Revised approach: build the ownership checks once, centrally (NSE issuer list, competition-authority merger notices, PE and VC portfolio pages), then apply them to every lead instead of per company.
- Look for customers through procurement award notices and supplier lists, not company websites.
- Expect roughly 1 verified company per 3 to 4 leads; the ~150-lead target stands.

### Next
- [x] Central checks built: Kenya exchange list (63 names) and PE/VC portfolio list (17 companies), applied automatically by the pipeline (`data/checks/`)
- [ ] Extend the PE/VC list: FMO, DEG, Proparco, more AVCA-member firms; add competition-authority merger notices as a multinational-ownership list
- [ ] Find named customers through procurement award notices for the 4 current leads
- [ ] Source the Kenya ownership checks: exchange listing list, competition-authority merger notices, PE and VC portfolio pages (see `docs/Sources.md`)
- [ ] Build the lead list by sector sweep (aim for ~150 leads to reach 50 verified)
- [ ] Verify each lead against `docs/Validation.md`; record sources in `data/raw/leads.csv`
- [ ] Run `npm run pipeline -- --phase 1` after each batch
- [ ] Review first 10 verified dossiers end to end before scaling
- [ ] Anchor verified dossiers on Fuji

### Sector sweep (Kenya)
| Sector | Leads | Verified |
|---|---|---|
| Food, beverage, agro-processing | 4 | 0 |
| Packaging, plastics, chemicals | 0 | 0 |
| Construction materials and fabrication | 0 | 0 |
| Pharma, medical supply | 0 | 0 |
| Logistics, cold chain | 0 | 0 |
| Textiles, leather, furniture | 0 | 0 |
| Water, energy, waste services | 0 | 0 |

## Phases 2 to 5
Each phase repeats Phase 1: ownership sources for the new country first, then sector sweep, then verification. Country-specific registry and exchange sources are added to `docs/Sources.md` when the phase starts.

## Log
- 2026-12-17: Central checks added (exchange list, PE/VC list). The PE/VC list is partial: absence never counts as a pass.
- 2026-12-17: First food and agro sweep: 4 leads, 0 verified. See Phase 1 notes.
- 2026-12-15: Project restarted as Riftline Unlisted. Scope widened to Africa, unlisted-only rule adopted, phase plan written.
