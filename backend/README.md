# KHC-DE FastAPI Backend

Minimal FastAPI server that exposes the required API endpoints and uses existing pipeline artifacts.

## Prerequisites
- Python 3.10+

## Install (project-local)
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Run
```bash
uvicorn backend.main:app --reload --port 8000
```

## Endpoints
- `GET /api/discover`
- `GET /api/profile/{id}`
- `GET /api/registry`
- `POST /api/pipeline/run`

