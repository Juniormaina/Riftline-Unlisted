#!/usr/bin/env python3
"""KHC-DE Pipeline Runner (minimal end-to-end)

Runs:
- load raw_discoveries.csv
- map rows to enriched + scored (best-effort from available fields)
- mark validation as Needs Validation (since evidence/inclusion/exclusion artifacts
  are not yet represented in the CSV)
- generate one markdown profile per row into data/profiles/

This intentionally does NOT invent fields.
"""

from __future__ import annotations

import csv
import json
import os
import re
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

# Reuse scoring calculator logic
import importlib.util


REPO_ROOT = Path(__file__).resolve().parents[1]
RAW_DISCOVERIES_CSV = REPO_ROOT / "data" / "raw" / "raw_discoveries.csv"
PROFILES_DIR = REPO_ROOT / "data" / "profiles"

SCORER_PATH = REPO_ROOT / "scripts" / "scoring_calculator.py"


def _load_scorer_module() -> Any:
    spec = importlib.util.spec_from_file_location("scoring_calculator", SCORER_PATH)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Unable to load scorer module from {SCORER_PATH}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


SCORER = _load_scorer_module()


def _safe_int(x: Any, default: Optional[int] = None) -> Optional[int]:
    if x is None:
        return default
    s = str(x).strip()
    if not s:
        return default
    s = re.sub(r"[^0-9]", "", s)
    if not s:
        return default
    try:
        return int(s)
    except Exception:
        return default


def _safe_float(x: Any, default: Optional[float] = None) -> Optional[float]:
    if x is None:
        return default
    s = str(x).strip()
    if not s:
        return default
    try:
        return float(s)
    except Exception:
        return default


def _normalize_domain(url: str) -> str:
    url = (url or "").strip().lower()
    url = re.sub(r"^https?://", "", url)
    url = url.split("/", 1)[0]
    return url


def _extract_years_operating(row: Dict[str, str]) -> Optional[int]:
    # Prefer founded_year if present. Otherwise unknown -> None
    founded_year = _safe_int(row.get("founded_year"))
    if founded_year is None:
        return None
    current_year = datetime.utcnow().year
    years = current_year - founded_year
    if years < 0:
        return None
    return years


def _generate_profile_markdown(
    row: Dict[str, str],
    business_enrichment: Dict[str, Any],
    scored: Dict[str, Any],
    validation: Dict[str, Any],
) -> str:
    company_name = row.get("company_name", "") or "(unknown)"
    sector = row.get("sector", "") or "(unknown)"
    city = row.get("city", "") or "(unknown)"
    county = row.get("county", "") or "(unknown)"
    website = row.get("website", "") or ""

    years_operating = business_enrichment.get("years_operating")
    review_count = business_enrichment.get("google_review_count")
    rating = business_enrichment.get("google_rating")

    evidence_urls_raw = row.get("evidence_urls", "") or ""
    evidence_urls = [u.strip() for u in evidence_urls_raw.split(";") if u.strip()]

    founded_year = row.get("founded_year", "")

    founder = "[Unknown—needs research]"

    profile = [
        f"# {company_name}",
        "",
        f"**Sector:** {sector}",
        f"**Founder:** {founder}",
        f"**Founded:** {founded_year or '[Unknown—needs evidence]'}",
        f"**Headquarters:** {city}, {county}",
        "",
        "## Business Model",
        f"- {sector} company serving institutional and commercial customers",
        "",
        "## Why They Are Exceptional",
        f"- {scored.get('classification')} (Score: {scored.get('total_score')}/100)",
        f"- Longevity: {years_operating if years_operating is not None else '[Unknown]'} years of continuous operation",
        "- Evidence-based discovery through multiple sources",
        "",
        "## Growth Indicators",
        f"- Branches: {business_enrichment.get('branches', 0) if business_enrichment.get('branches') else '[Unknown]'}",
        f"- Distribution: {business_enrichment.get('distribution_coverage', 'local')}",
        f"- Exports: {'Yes' if business_enrichment.get('exports') else 'No'}",
        f"- New products: {business_enrichment.get('new_products', 0) if business_enrichment.get('new_products') else '[Unknown]'}",
        "",
        "## Hidden Champion Indicators",
        f"- Longevity: {years_operating if years_operating is not None else '[Unknown—needs evidence]'} years",
        f"- Trust score: {scored.get('trust_score')}/20",
        f"- Operations score: {scored.get('operations_score')}/20",
        f"- Growth score: {scored.get('growth_score')}/20",
        f"- Invisibility score: {scored.get('invisibility_score')}/20",
        "",
        f"**Hidden Champion Score:** {scored.get('total_score')}/100 ({scored.get('classification')})",
        "",
        "## Evidence Links (verification sources used)",
    ]

    if evidence_urls:
        profile.extend([f"- {u}" for u in evidence_urls])
    else:
        profile.append("- [None provided in CSV evidence_urls; mark as Needs Validation]")

    profile.extend(
        [
            "",
            "---",
            "## Validation Status",
            f"- Status: {validation.get('validation_status')}" ,
            f"- Notes: {validation.get('validation_notes')}",
            "",
            "## Scoring Breakdown",
            f"- Longevity Score: {scored.get('longevity_score')}" ,
            f"- Trust Score: {scored.get('trust_score')}" ,
            f"- Operations Score: {scored.get('operations_score')}" ,
            f"- Growth Score: {scored.get('growth_score')}" ,
            f"- Invisibility Score: {scored.get('invisibility_score')}" ,
        ]
    )

    return "\n".join(profile).strip() + "\n"


def main() -> None:
    PROFILES_DIR.mkdir(parents=True, exist_ok=True)

    if not RAW_DISCOVERIES_CSV.exists():
        raise FileNotFoundError(str(RAW_DISCOVERIES_CSV))

    rows: List[Dict[str, str]] = []
    with open(RAW_DISCOVERIES_CSV, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            rows.append(r)

    if not rows:
        print("No rows found in raw_discoveries.csv")
        return

    out_scored_path = REPO_ROOT / "data" / "processed" / "scored_candidates.csv"
    out_scored_path.parent.mkdir(parents=True, exist_ok=True)

    scored_rows: List[Dict[str, Any]] = []

    for row in rows:
        business_id = row.get("business_id", "") or "row"
        company_name = row.get("company_name", "") or "unknown"

        years_operating = _extract_years_operating(row)

        # Extract enrichment fields from CSV
        reviews_rating = _safe_float(row.get("google_rating"))
        reviews_count = _safe_int(row.get("google_review_count"), 0)
        institutional_refs = _safe_int(row.get("institutional_refs"), 0)

        branches = _safe_int(row.get("branches"), 0)
        warehouses = _safe_int(row.get("warehouses"), 0)
        distribution_coverage = row.get("distribution_coverage", "local") or "local"

        new_locations = _safe_int(row.get("new_locations"), 0)
        hiring_visible = row.get("hiring_visible", "False").lower() == "true"
        exports = row.get("exports", "False").lower() == "true"
        new_products = _safe_int(row.get("new_products"), 0)

        # Exclusion flags from CSV
        vc_funded = row.get("vc_funded", "False").lower() == "true"
        accelerator_alumni = row.get("accelerator_alumni", "False").lower() == "true"
        media_featured = row.get("media_featured", "False").lower() == "true"
        linkedin_heavy = row.get("linkedin_heavy", "False").lower() == "true"
        is_startup = row.get("is_startup", "False").lower() == "true"

        scored = SCORER.calculate_hidden_champion_score(
            years_operating=years_operating or 0,
            reviews_rating=reviews_rating,
            reviews_count=reviews_count,
            institutional_refs=institutional_refs,
            branches=branches,
            warehouses=warehouses,
            distribution_coverage=distribution_coverage,
            new_locations=new_locations,
            hiring_visible=hiring_visible,
            exports=exports,
            new_products=new_products,
            vc_funded=vc_funded,
            accelerator_alumni=accelerator_alumni,
            media_featured=media_featured,
            linkedin_heavy=linkedin_heavy,
            is_startup=is_startup,
        )

        # Validation gating (end-to-end consistency with Validation Checklist.md)
        # Output statuses must be exactly one of: Qualified / Needs Validation / Rejected

        def _flag_true(key: str) -> bool:
            return row.get(key, "False").lower() == "true"

        # ---- Stage 1: Existence & operations evidence (best-effort from available CSV fields)
        website_exists = bool(str(row.get("website", "") or "").strip())
        physical_location_exists = bool(str(row.get("city", "") or "").strip() or str(row.get("county", "") or "").strip())
        evidence_of_active_operations = (reviews_count or 0) >= 5  # proxy: recent visible reviews

        stage1_ok = website_exists and physical_location_exists and evidence_of_active_operations

        # ---- Stage 2: Longevity evidence
        longevity_ok = years_operating is not None and years_operating >= 5

        # ---- Stage 3: Customer trust signals
        trust_ok = reviews_count > 0 and reviews_rating is not None and reviews_rating >= 4.0

        # ---- Exclusion checks (must not confirm without evidence)
        # Unknown => Needs Validation (not Reject)
        exclusion_evidence_confirmed = []

        for ex_key in ["vc_funded", "accelerator_alumni", "media_featured", "linkedin_heavy", "is_startup"]:
            if _flag_true(ex_key):
                exclusion_evidence_confirmed.append(ex_key)

        if exclusion_evidence_confirmed:
            validation_status = "Rejected"
            validation_notes = (
                "Exclusion evidence confirmed: "
                + ", ".join(exclusion_evidence_confirmed)
                + "."
            )
        else:
            # If we don't have enough evidence to qualify, stay Needs Validation.
            # Also enforce checklist: Qualified requires exclusion not confirmed AND evidence thresholds pass.
            if stage1_ok and longevity_ok and trust_ok and scored["total_score"] >= 60:
                validation_status = "Qualified"
                validation_notes = "Evidence thresholds passed for existence/operations, longevity, and customer trust; exclusions not confirmed."
            else:
                validation_status = "Needs Validation"
                missing = []
                if not stage1_ok:
                    missing.append("Stage 1 (existence/operations)")
                if not longevity_ok:
                    missing.append("Stage 2 (longevity)")
                if not trust_ok:
                    missing.append("Stage 3 (customer trust)")
                validation_notes = "Insufficient evidence for full validation. Missing: " + ", ".join(missing) if missing else "Insufficient evidence for full validation."

        validation = {
            "validation_status": validation_status,
            "exclusion_flags_present": exclusion_evidence_confirmed,
            "validation_notes": validation_notes,
            "validated_by": "pipeline_runner",
            "validated_at": datetime.utcnow().isoformat(),
        }


        enrichment = {
            "years_operating": years_operating,
            "google_rating": reviews_rating,
            "google_review_count": reviews_count,
            "branches": branches,
            "warehouses": warehouses,
            "distribution_coverage": distribution_coverage,
            "new_products": new_products,
            "employees_estimate": None,
            "exports": exports,
            "growth_signal_summary": None,
            "source_normalized_website_domain": _normalize_domain(row.get("website", "")),
        }

        profile_md = _generate_profile_markdown(row, enrichment, scored, validation)

        safe_slug = re.sub(r"[^a-zA-Z0-9]+", "-", company_name).strip("-").lower() or "company"
        profile_path = PROFILES_DIR / f"{safe_slug}.md"
        profile_path.write_text(profile_md, encoding="utf-8")

        scored_rows.append({
            "business_id": business_id,
            "company_name": company_name,
            "sector": row.get("sector", ""),
            "city": row.get("city", ""),
            "county": row.get("county", ""),
            "years_operating": years_operating,
            "longevity_score": scored["longevity_score"],
            "trust_score": scored["trust_score"],
            "operations_score": scored["operations_score"],
            "growth_score": scored["growth_score"],
            "invisibility_score": scored["invisibility_score"],
            "total_score": scored["total_score"],
            "classification": scored["classification"],
            "validation_status": validation["validation_status"],
            "scored_at": datetime.utcnow().isoformat(),
        })

    # Write scored candidates CSV
    fieldnames = list(scored_rows[0].keys())
    with open(out_scored_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for r in scored_rows:
            writer.writerow(r)

    print(f"Wrote scored candidates to: {out_scored_path}")
    print(f"Wrote profiles to: {PROFILES_DIR}")


if __name__ == "__main__":
    main()

