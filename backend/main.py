from __future__ import annotations

import hashlib
import json
import os
import subprocess
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

REPO_ROOT = Path(__file__).resolve().parents[1]
DATA_PROCESSED = REPO_ROOT / "data" / "processed"
PROFILES_DIR = REPO_ROOT / "data" / "profiles"
VERIFIED_DIR = REPO_ROOT / "data" / "verified"
PUBLIC_REGISTRY_PATH = VERIFIED_DIR / "public_registry.json"

SCORED_CANDIDATES_CSV = DATA_PROCESSED / "scored_candidates.csv"

app = FastAPI(title="KHC-DE FastAPI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _sha256_text(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def _ensure_public_registry() -> List[Dict[str, Any]]:
    VERIFIED_DIR.mkdir(parents=True, exist_ok=True)
    if not PUBLIC_REGISTRY_PATH.exists():
        PUBLIC_REGISTRY_PATH.write_text("[]", encoding="utf-8")
    try:
        return json.loads(PUBLIC_REGISTRY_PATH.read_text(encoding="utf-8"))
    except Exception:
        PUBLIC_REGISTRY_PATH.write_text("[]", encoding="utf-8")
        return []


def _write_public_registry(entries: List[Dict[str, Any]]) -> None:
    VERIFIED_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_REGISTRY_PATH.write_text(json.dumps(entries, indent=2, sort_keys=True), encoding="utf-8")


def _load_scored_candidates() -> List[Dict[str, Any]]:
    if not SCORED_CANDIDATES_CSV.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Missing {SCORED_CANDIDATES_CSV}. Run POST /api/pipeline/run first.",
        )

    df = pd.read_csv(SCORED_CANDIDATES_CSV)
    # stable id: row order
    results: List[Dict[str, Any]] = []
    for idx, row in df.iterrows():
        score = row.get("total_score")
        results.append(
            {
                "id": str(idx),
                "business_id": str(row.get("business_id", idx)),
                "company_name": str(row.get("company_name", "")),
                "sector": str(row.get("sector", "")),
                "location": ", ".join(
                    [str(x) for x in [row.get("city", ""), row.get("county", "")] if str(x).strip()]
                ),
                "score": float(score) if score == score else None,
                "classification": row.get("classification"),
                "validation_status": row.get("validation_status"),
            }
        )
    return results


def _profile_path_by_id(id_: str, company_name: str) -> Optional[Path]:
    # run_pipeline uses a slugified filename from company_name.
    # We re-derive a simple slug strategy and fall back to unknown.md.
    import re

    safe_slug = re.sub(r"[^a-zA-Z0-9]+", "-", company_name).strip("-").lower() or "company"
    p = PROFILES_DIR / f"{safe_slug}.md"
    if p.exists():
        return p

    fallback = PROFILES_DIR / "unknown.md"
    if fallback.exists():
        return fallback

    return None


def _parse_profile_markdown(md: str) -> Dict[str, Any]:
    # Minimal extraction: return markdown as-is and also extract score/classification line if present.
    out: Dict[str, Any] = {"profile_markdown": md}

    # Hidden Champion Score: X/100 (Classification)
    import re

    m = re.search(r"Hidden Champion Score:\s*([0-9]+)\/100\s*\(([^)]+)\)", md)
    if m:
        out["score"] = int(m.group(1))
        out["classification"] = m.group(2).strip()
    return out


def _update_public_registry_from_profiles(candidates: List[Dict[str, Any]]) -> None:
    entries: List[Dict[str, Any]] = []

    for c in candidates:
        prof_path = _profile_path_by_id(c["id"], c.get("company_name", ""))
        if not prof_path or not prof_path.exists():
            continue
        md = prof_path.read_text(encoding="utf-8")
        profile_hash = _sha256_text(md)
        entries.append(
            {
                "company": c.get("company_name"),
                "sector": c.get("sector"),
                "score": c.get("score"),
                "validation_status": c.get("validation_status"),
                "profile_hash": profile_hash,
                "timestamp": datetime.utcnow().isoformat(),

            }
        )

    # Keep stable-ish ordering: higher score first.
    entries.sort(key=lambda x: (-(x.get("score") or 0), x.get("company")))
    _write_public_registry(entries)


@app.get("/api/discover")
def api_discover() -> Dict[str, Any]:
    candidates = _load_scored_candidates()
    # UI cards use these fields.
    return {"items": candidates}


@app.get("/api/profile/{id_}")
def api_profile(id_: str) -> Dict[str, Any]:
    candidates = _load_scored_candidates()
    try:
        idx = int(id_)
    except Exception:
        raise HTTPException(status_code=400, detail="id must be an integer row id")

    if idx < 0 or idx >= len(candidates):
        raise HTTPException(status_code=404, detail="Profile not found")

    c = candidates[idx]
    prof_path = _profile_path_by_id(c["id"], c.get("company_name", ""))
    if not prof_path:
        raise HTTPException(status_code=404, detail="Profile markdown not found")

    md = prof_path.read_text(encoding="utf-8")
    parsed = _parse_profile_markdown(md)
    # keep UI fields minimal; rely on markdown text for details
    parsed.update(
        {
            "id": c["id"],
            "company": c.get("company_name"),
            "sector": c.get("sector"),
            "location": c.get("location"),
            "score": parsed.get("score", c.get("score")),
            "validation_status": c.get("validation_status"),
        }
    )
    return parsed


@app.get("/api/registry")
def api_registry() -> Dict[str, Any]:
    entries = _ensure_public_registry()
    return {"items": entries}


@app.post("/api/pipeline/run")
def api_pipeline_run() -> Dict[str, Any]:
    # run existing pipeline script
    script_path = REPO_ROOT / "scripts" / "run_pipeline.py"
    if not script_path.exists():
        raise HTTPException(status_code=500, detail=f"Missing pipeline script at {script_path}")

    proc = subprocess.run(
        ["python3", str(script_path)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )

    # best-effort: update public registry even if pipeline partially fails
    candidates: List[Dict[str, Any]] = []
    try:
        candidates = _load_scored_candidates()
        _update_public_registry_from_profiles(candidates)
    except Exception:
        # do not crash the endpoint
        pass

    if proc.returncode != 0:
        raise HTTPException(status_code=500, detail=proc.stderr[-2000:])

    return {
        "ok": True,
        "stdout": proc.stdout[-2000:],
        "stderr": proc.stderr[-2000:],
    }

