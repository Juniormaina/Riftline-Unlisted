# Central checks

Lists applied to every lead by the pipeline. They answer the ownership questions once, so a lead only needs company-specific work where a list cannot decide.

| File | Used for | Source | Retrieved |
|---|---|---|---|
| `listed_kenya.csv` | `listed` | NSE market-segment page (primary); a secondary sector list for names missing from the NSE extract, marked by its source column | 2026-12-17 |
| `pe_vc_kenya.csv` | `pe_vc_backed` | Investor portfolio pages and press releases, one source URL per row | 2026-12-17 |

## Rules
- A match sets the flag to `yes` and excludes the lead.
- No match on a current list sets the flag to `no` for `listed` only, and the dossier says which list and date it was checked against. Portfolio lists are never complete, so absence there stays `unknown`.
- Match is on normalised legal name (case, punctuation and suffixes such as Ltd, Plc, Limited removed). Subsidiaries of listed groups are not caught by name and still need a manual check.
- Refresh lists at least every 6 months and note the date here.
- Companies in receivership or administration are kept: they remain listed.
