"""
Tamil Nadu Water Risk Monitoring Dashboard - Backend API

IMPORTANT: All water-level, rainfall, and risk data served by this API is
SYNTHETIC / PROJECTED data generated for academic prototyping purposes only.
It is NOT sourced from IMD, PWD, CWC, or any official government agency, and
must not be represented as such.
"""
import json
import os
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from services.qwen_summary import generate_district_summary

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "districts.json"

app = FastAPI(
    title="Tamil Nadu Water Risk Monitoring API",
    description=(
        "Serves SYNTHETIC/PROJECTED water-risk data for Tamil Nadu districts. "
        "Not official government data."
    ),
    version="1.0.0",
)

# Allow the Vite dev server (and any localhost origin) to call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _load_districts() -> list[dict]:
    if not DATA_PATH.exists():
        raise HTTPException(status_code=500, detail="District data file not found")
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def _normalize(name: str) -> str:
    """Normalize a district name for robust, case/spacing-insensitive matching."""
    return name.strip().lower().replace(" ", "").replace("-", "").replace("_", "")


def _find_district(districts: list[dict], name: str) -> Optional[dict]:
    target = _normalize(name)
    for d in districts:
        if _normalize(d["district"]) == target:
            return d
    return None


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "tn-water-risk-api",
        "data_disclaimer": "SYNTHETIC/PROJECTED DATA — NOT OFFICIAL GOVERNMENT DATA",
    }


@app.get("/api/districts")
def get_districts():
    districts = _load_districts()
    return {
        "count": len(districts),
        "disclaimer": "SYNTHETIC/PROJECTED DATA — NOT OFFICIAL GOVERNMENT DATA",
        "districts": districts,
    }


@app.get("/api/district/{district}")
def get_district(district: str):
    districts = _load_districts()
    record = _find_district(districts, district)
    if record is None:
        raise HTTPException(
            status_code=404,
            detail=f"District '{district}' not found. Check spelling / district name.",
        )
    return record


@app.get("/api/district/{district}/summary")
def get_district_summary(district: str):
    districts = _load_districts()
    record = _find_district(districts, district)
    if record is None:
        raise HTTPException(
            status_code=404,
            detail=f"District '{district}' not found. Check spelling / district name.",
        )
    summary, source = generate_district_summary(record)
    return {"district": record["district"], "summary": summary, "source": source}


@app.get("/api/summary")
def get_summary():
    districts = _load_districts()
    counts = {"Low": 0, "Moderate": 0, "High": 0}
    for d in districts:
        cat = d.get("risk_category", "")
        if cat in counts:
            counts[cat] += 1
    return {
        "total_districts": len(districts),
        "low_risk": counts["Low"],
        "moderate_risk": counts["Moderate"],
        "high_risk": counts["High"],
        "disclaimer": "SYNTHETIC/PROJECTED DATA — NOT OFFICIAL GOVERNMENT DATA",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
