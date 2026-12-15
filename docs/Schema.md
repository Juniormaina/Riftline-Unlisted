# Lead schema (`data/raw/leads.csv`)

One row per company. Duplicates (same website domain or same country and name) are dropped by the pipeline.

| Column | Notes |
|---|---|
| company_name, country | Required |
| phase | 1 to 5, matches `progress.md` |
| sector, city, region, website | |
| founded_year | Integer; sourced |
| founded_evidence_url | Required for Verified |
| ownership_evidence_url | Required for Verified |
| ownership_summary | One line |
| listed, multinational_owned, pe_vc_backed, state_owned, accelerator_alumni, startup_media | `yes`, `no` or `unknown` |
| named_customers | Count of named, sourced institutional customers |
| sites | Count of operating sites |
| staff_band | `<10`, `10-49`, `50-249`, `250+` |
| distribution | `local`, `regional`, `national`, `export` |
| expansions | New sites, lines or markets in the last 5 years |
| exports | `yes` or `no` |
| evidence_urls | Semicolon-separated additional sources |
| retrieved_date | ISO date the sources were checked |
| notes | Free text |

## Outputs
- `data/processed/companies.json` and `.csv`: status, tier, score breakdown, open items
- `data/dossiers/<id>.md`: one dossier per company
- `data/verified/registry.json`: verified companies with dossier hashes

Company id is `<country code>-<name slug>`, for example `ke-example-ltd`.
