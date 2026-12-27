"""
Generates a short natural-language summary for a district's water-risk data.

Tries the Hugging Face Inference API (Qwen model) first, using the
HF_API_TOKEN environment variable. If the token is missing, the request
fails, or the API is unreachable for any reason, falls back to a
deterministic template-based summary so the application keeps working.
"""
import os
from typing import Tuple

try:
    import requests
except ImportError:  # requests should be in requirements.txt, but guard anyway
    requests = None

HF_API_URL = "https://api-inference.huggingface.co/models/Qwen/Qwen2.5-1.5B-Instruct"
REQUEST_TIMEOUT_SECONDS = 12


def _fallback_summary(record: dict) -> str:
    district = record["district"]
    category = record["risk_category"]
    water_level = record["current_water_level"]
    rainfall = record["current_rainfall"]
    proj_rainfall = record["projected_next_year_rainfall"]
    proj_water_level = record["projected_next_year_water_level"]

    if proj_rainfall >= rainfall:
        rain_trend = "is projected to slightly improve"
    else:
        rain_trend = "is projected to decline further"

    if category == "High":
        concern = (
            "low current water availability combined with a weak rainfall outlook, "
            "which keeps this district in the high-risk band"
        )
    elif category == "Moderate":
        concern = (
            "a moderate balance between current water availability and rainfall trends, "
            "warranting continued monitoring"
        )
    else:
        concern = (
            "relatively healthy current water levels supported by favorable rainfall patterns"
        )

    return (
        f"{district} currently has a {category.upper()} water-risk level. "
        f"Current water level is {water_level}% of capacity and current rainfall is "
        f"{rainfall} mm. Rainfall for next year {rain_trend}, projected at "
        f"{proj_rainfall} mm, with an estimated water level of {proj_water_level}%. "
        f"The main concern is {concern}. "
        f"(Synthetic/projected estimate — not an official forecast.)"
    )


def _try_qwen_summary(record: dict) -> str | None:
    token = os.environ.get("HF_API_TOKEN")
    if not token or requests is None:
        return None

    prompt = (
        "Write a 2-3 sentence summary of this Tamil Nadu district's water situation. "
        "Be factual and concise. Data (synthetic/projected, for an academic prototype): "
        f"District={record['district']}, RiskCategory={record['risk_category']}, "
        f"CurrentWaterLevelPct={record['current_water_level']}, "
        f"CurrentRainfallMm={record['current_rainfall']}, "
        f"ProjectedNextYearRainfallMm={record['projected_next_year_rainfall']}, "
        f"ProjectedNextYearWaterLevelPct={record['projected_next_year_water_level']}."
    )

    try:
        response = requests.post(
            HF_API_URL,
            headers={"Authorization": f"Bearer {token}"},
            json={
                "inputs": prompt,
                "parameters": {"max_new_tokens": 150, "temperature": 0.4},
            },
            timeout=REQUEST_TIMEOUT_SECONDS,
        )
        if response.status_code != 200:
            return None
        data = response.json()

        # HF text-generation responses are typically a list of {"generated_text": ...}
        text = None
        if isinstance(data, list) and data and "generated_text" in data[0]:
            text = data[0]["generated_text"]
        elif isinstance(data, dict) and "generated_text" in data:
            text = data["generated_text"]

        if not text:
            return None

        # Some models echo the prompt back; strip it if present.
        if text.startswith(prompt):
            text = text[len(prompt):].strip()

        return text.strip() or None
    except Exception:
        return None


def generate_district_summary(record: dict) -> Tuple[str, str]:
    """
    Returns (summary_text, source) where source is "qwen" or "fallback".
    """
    qwen_text = _try_qwen_summary(record)
    if qwen_text:
        return qwen_text, "qwen"
    return _fallback_summary(record), "fallback"
