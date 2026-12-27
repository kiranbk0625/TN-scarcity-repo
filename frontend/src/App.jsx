import { useEffect, useMemo, useState } from "react";
import TamilNaduMap, { normalize } from "./components/TamilNaduMap.jsx";
import DistrictPanel from "./components/DistrictPanel.jsx";
import DashboardStats from "./components/DashboardStats.jsx";
import { fetchDistricts, fetchSummary } from "./api.js";
import "./App.css";

export default function App() {
  const [districts, setDistricts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [geoData, setGeoData] = useState(null);
  const [selectedName, setSelectedName] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      try {
        const [districtsRes, summaryRes, geoRes] = await Promise.all([
          fetchDistricts(),
          fetchSummary(),
          fetch("/tamil_nadu_districts.geojson").then((r) => {
            if (!r.ok) throw new Error("Failed to load district boundaries");
            return r.json();
          }),
        ]);
        if (cancelled) return;
        setDistricts(districtsRes.districts);
        setSummary(summaryRes);
        setGeoData(geoRes);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load dashboard data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const districtsByName = useMemo(() => {
    const map = new Map();
    for (const d of districts) {
      map.set(normalize(d.district), d);
    }
    return map;
  }, [districts]);

  const selectedDistrict = selectedName
    ? districtsByName.get(normalize(selectedName))
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-title">
          <span className="app-eyebrow">Academic prototype</span>
          <h1>Tamil Nadu Water Risk Monitoring Dashboard</h1>
        </div>
       
      </header>

      <DashboardStats summary={summary} loading={loading} />

      {error && (
        <div className="app-error">
          Couldn't load dashboard data: {error}. Confirm the backend is
          running at the configured API URL.
        </div>
      )}

      <main className="app-main">
        <TamilNaduMap
          geoData={geoData}
          districtsByName={districtsByName}
          selectedDistrict={selectedDistrict?.district}
          onSelectDistrict={setSelectedName}
        />
        <DistrictPanel district={selectedDistrict} />
      </main>

      
    </div>
  );
}
