# Tamil Nadu Water Risk Monitoring Dashboard

A small academic prototype: an interactive map of Tamil Nadu's 38 districts,
color-coded by water-risk severity, with a detail panel showing current vs.
projected water/rainfall figures and an AI-generated (or template-based)
summary per district.

> **SYNTHETIC/PROJECTED DATA — NOT OFFICIAL GOVERNMENT DATA.** All water
> level, rainfall, projection, and risk-score values in this project are
> deterministic synthetic data generated for demonstration purposes. They are
> **not** sourced from IMD, PWD, CWC, or any government agency and must not
> be presented as official forecasts.

## Technologies

- **Frontend:** React + Vite, React-Leaflet / Leaflet (map), Recharts (chart)
- **Backend:** Python + FastAPI
- **Storage:** Plain JSON files (no database)
- **Optional AI summary:** Qwen via the Hugging Face Inference API, with an
  automatic template-based fallback when no API token is configured

## Folder structure

```
project/
├── backend/
│   ├── main.py                  # FastAPI app and routes
│   ├── data/districts.json      # Synthetic data for all 38 districts
│   ├── services/qwen_summary.py # Qwen call + fallback summary logic
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TamilNaduMap.jsx
│   │   │   ├── DistrictPanel.jsx
│   │   │   ├── DashboardStats.jsx
│   │   │   └── Legend.jsx
│   │   ├── api.js               # Backend API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/tamil_nadu_districts.geojson
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Installation & running

### Backend

```bash
cd backend
pip install -r requirements.txt
# Optional: cp .env.example .env and set HF_API_TOKEN to enable AI summaries
python3 -m uvicorn main:app --reload --port 8000
```

The API runs at `http://localhost:8000`. Verify with `GET /api/health`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173` (Vite prints the exact URL). It
expects the backend at `http://localhost:8000` by default — override with
`VITE_API_BASE_URL` (see `frontend/.env.example`) if your backend runs
elsewhere.

## API endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | API status check |
| GET | `/api/districts` | All 38 districts' data |
| GET | `/api/district/{district}` | Single district's data (name matching is case/spacing-insensitive) |
| GET | `/api/district/{district}/summary` | AI-generated (Qwen) or fallback template summary |
| GET | `/api/summary` | Statewide counts (total / low / moderate / high risk) |

## How the data works

`backend/data/districts.json` contains one record per district:

```json
{
  "district": "Ariyalur",
  "current_water_level": 48,
  "current_rainfall": 850,
  "projected_next_year_rainfall": 817,
  "projected_next_year_water_level": 47.1,
  "risk_score": 55.9,
  "risk_category": "Moderate",
  "note": "delta-adjacent, moderate"
}
```

Values are generated deterministically (see the data-generation logic) from
each district's approximate real-world rainfall tendency (e.g. rain-shadow
districts trend drier, Western Ghats/delta districts trend wetter), with
consistent logical relationships: lower rainfall → lower water availability
→ higher risk score; higher projected rainfall → generally lower risk. This
is **illustrative synthetic data**, not a real hydrological model or
forecast.

District boundaries in `frontend/public/tamil_nadu_districts.geojson` are
real Tamil Nadu district polygons (current 38-district configuration,
post-2019/20 reorganization), sourced from a public open-data GeoJSON
collection and simplified for performance. District names in the JSON data
and the GeoJSON are matched robustly (case/whitespace-insensitive) on both
frontend and backend.

## Hugging Face / Qwen setup (optional)

The district summary endpoint tries the Hugging Face Inference API (a Qwen
model) if `HF_API_TOKEN` is set as an environment variable on the backend.
If the token is missing, the request fails, or the API is unreachable, the
backend automatically falls back to a template-based summary — the app
keeps working either way. The token is never exposed to the frontend.

## Disclaimer

This is a small academic prototype. All displayed water levels, rainfall
figures, and future projections are synthetic/illustrative and must not be
used for real-world water-resource planning or decision-making.
"# TN-scarcity-repo" 
