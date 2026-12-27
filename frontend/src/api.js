const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function getJson(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

export function fetchDistricts() {
  return getJson("/api/districts");
}

export function fetchDistrict(name) {
  return getJson(`/api/district/${encodeURIComponent(name)}`);
}

export function fetchDistrictSummary(name) {
  return getJson(`/api/district/${encodeURIComponent(name)}/summary`);
}

export function fetchSummary() {
  return getJson("/api/summary");
}

export function fetchHealth() {
  return getJson("/api/health");
}
