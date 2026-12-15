# Definition

## Required
1. **Africa-based.** Incorporated in, or materially operating in, the phase's country.
2. **5+ years operating.** Sourced founding year; a documented successor of an older business may count, with a note.
3. **Named institutional customer.** At least one customer or contract that can be named and linked (corporate, NGO, government, DFI-funded programme).
4. **Independent.** Evidence for each exclusion below.

## Excluded
| Flag | Excluded when |
|---|---|
| `listed` | Shares trade on any exchange, including cross-listing |
| `multinational_owned` | A multinational group holds control, directly or through a regional holding |
| `pe_vc_backed` | Any PE, venture, growth-equity or DFI equity investment announced or recorded |
| `state_owned` | Government or a state corporation holds control |
| `accelerator_alumni` | Alumnus of an accelerator or regular startup-competition entrant |
| `startup_media` | Regular coverage in startup and tech media |

Each flag is `yes`, `no` or `unknown`. `yes` excludes. `unknown` blocks verification until checked.

## Statuses
- **Verified**: passes every gate, has sources, scores 70 or more.
- **Needs evidence**: no exclusion found, but something is unchecked or unsourced. The dossier lists what.
- **Below threshold**: clean and evidenced, but scores under 70.
- **Excluded**: at least one flag is `yes`. Kept on file so it is not researched twice.

## Borderline cases
- Minority DFI loan (debt) does not exclude; DFI equity does.
- A family conglomerate with a listed subsidiary is judged per entity; the dossier records which entity is assessed.
- A company bought by a multinational after verification is re-flagged and removed from the registry on the next run.
