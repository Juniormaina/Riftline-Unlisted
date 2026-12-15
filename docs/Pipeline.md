# Operating the pipeline

## Per batch
1. Add leads to `data/raw/leads.csv` with `phase` set.
2. Work each lead through [`Validation.md`](Validation.md); fill the sourced columns.
3. `npm run pipeline -- --phase N`
4. Read warnings (duplicates, skipped rows) and the open items on each dossier.
5. Update the counts in `progress.md`.

## Re-checks
Re-run ownership checks on every verified company at least every 6 months. A change in any flag removes the company from the registry on the next run.

## Anchoring
`POST /api/chain/anchor/:id` writes a verified entry's hash to `RiftlineRegistry` on Fuji. The record is read from `data/verified/registry.json`, never from the request.
