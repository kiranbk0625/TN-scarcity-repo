const STAT_CONFIG = [
  { key: "total_districts", label: "Total districts", tone: "neutral" },
  { key: "low_risk", label: "Low risk", tone: "low" },
  { key: "moderate_risk", label: "Moderate risk", tone: "moderate" },
  { key: "high_risk", label: "High risk", tone: "high" },
];

export default function DashboardStats({ summary, loading }) {
  return (
    <div className="stats-strip">
      {STAT_CONFIG.map(({ key, label, tone }) => (
        <div className={`stat-card stat-${tone}`} key={key}>
          <div className="stat-value">
            {loading || !summary ? "—" : summary[key]}
          </div>
          <div className="stat-label">{label}</div>
        </div>
      ))}
    </div>
  );
}
