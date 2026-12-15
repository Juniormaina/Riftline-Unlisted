# Riftline API

Express API over the pipeline output in `data/`.

| Method | Path | Notes |
|---|---|---|
| GET | `/api/companies` | Optional `?status=Verified&country=Kenya` |
| GET | `/api/companies/:id` | Includes the dossier markdown |
| GET | `/api/registry` | Verified companies with dossier hashes |
| GET | `/api/chain/status` | Fuji connectivity and registry count |
| GET | `/api/chain/anchor/:id` | Reads the on-chain record |
| POST | `/api/pipeline/run` | Needs `x-api-key` |
| POST | `/api/chain/anchor/:id` | Needs `x-api-key`; anchors a verified entry |
