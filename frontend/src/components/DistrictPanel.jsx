import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { fetchDistrictSummary } from "../api.js";

const RISK_TONE = {
  Low: "low",
  Moderate: "moderate",
  High: "high",
};

export default function DistrictPanel({ district }) {
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summarySource, setSummarySource] = useState(null);

  useEffect(() => {
    if (!district) return;
    let cancelled = false;
    setSummary(null);
    setSummarySource(null);
    setSummaryLoading(true);

    fetchDistrictSummary(district.district)
      .then((res) => {
        if (cancelled) return;
        setSummary(res.summary);
        setSummarySource(res.source);
      })
      .catch(() => {
        if (cancelled) return;
        setSummary(
          "Summary unavailable right now — the district data above is still accurate."
        );
        setSummarySource("error");
      })
      .finally(() => {
        if (!cancelled) setSummaryLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [district]);

  if (!district) {
    return (
      <div className="district-panel district-panel-empty">
        <div className="empty-icon" aria-hidden="true">
          ◎
        </div>
        <p>Select a district on the map to view its water-risk details.</p>
      </div>
    );
  }

  const tone = RISK_TONE[district.risk_category] || "neutral";

  const chartData = [
    {
      metric: "Water level (%)",
      Current: district.current_water_level,
      Projected: district.projected_next_year_water_level,
    },
    {
      metric: "Rainfall (mm)",
      Current: district.current_rainfall,
      Projected: district.projected_next_year_rainfall,
    },
  ];

  return (
    <div className="district-panel">
      <div className="district-panel-header">
        <h2>{district.district}</h2>
        <span className={`risk-pill risk-pill-${tone}`}>
          {district.risk_category} risk
        </span>
      </div>

      <div className="risk-score-block">
        <div className="risk-score-label">Risk score</div>
        <div className="risk-score-value">{district.risk_score}</div>
        <RiskGauge score={district.risk_score} tone={tone} />
      </div>

      <dl className="metric-grid">
        <div className="metric-item">
          <dt>Current water level</dt>
          <dd>{district.current_water_level}%</dd>
        </div>
        <div className="metric-item">
          <dt>Current rainfall</dt>
          <dd>{district.current_rainfall} mm</dd>
        </div>
        <div className="metric-item">
          <dt>Projected rainfall (next yr)</dt>
          <dd>{district.projected_next_year_rainfall} mm</dd>
        </div>
        <div className="metric-item">
          <dt>Projected water level (next yr)</dt>
          <dd>{district.projected_next_year_water_level}%</dd>
        </div>
      </dl>

      <div className="chart-block">
        <div className="chart-block-title">Current vs. projected</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
            <XAxis
              dataKey="metric"
              tick={{ fontFamily: "var(--font-mono)", fontSize: 10, fill: "var(--color-ink-soft)" }}
              axisLine={{ stroke: "var(--color-line)" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontFamily: "var(--font-mono)", fontSize: 10, fill: "var(--color-ink-soft)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                fontFamily: "var(--font-body)",
                fontSize: 12,
                border: "1px solid var(--color-line)",
                borderRadius: 6,
              }}
            />
            <Bar dataKey="Current" fill="var(--color-accent)" radius={[3, 3, 0, 0]} />
            <Bar dataKey="Projected" fill="var(--color-primary)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="summary-block">
        <div className="summary-block-title">
          District summary
          {summarySource === "qwen" && (
            <span className="summary-source-tag">AI-generated</span>
          )}
          {summarySource === "fallback" && (
            <span className="summary-source-tag summary-source-tag-muted">
              Template summary
            </span>
          )}
        </div>
        {summaryLoading ? (
          <p className="summary-text summary-loading">Generating summary…</p>
        ) : (
          <p className="summary-text">{summary}</p>
        )}
      </div>

      <p className="district-note">
        Note: {district.note}. All figures are synthetic/projected estimates
        for this academic prototype.
      </p>
    </div>
  );
}

function RiskGauge({ score, tone }) {
  const pct = Math.max(0, Math.min(100, score));
  return (
    <div className="risk-gauge" aria-hidden="true">
      <div className="risk-gauge-track">
        <div
          className={`risk-gauge-fill risk-gauge-fill-${tone}`}
          style={{ width: `${pct}%` }}
        />
        <div className="risk-gauge-marker" style={{ left: `${pct}%` }} />
      </div>
      <div className="risk-gauge-ticks">
        <span>0</span>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>100</span>
      </div>
    </div>
  );
}
