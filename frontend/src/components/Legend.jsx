export default function Legend() {
  const items = [
    { label: "Low risk", color: "var(--risk-low)" },
    { label: "Moderate risk", color: "var(--risk-moderate)" },
    { label: "High risk", color: "var(--risk-high)" },
  ];

  return (
    <div className="legend">
      <div className="legend-title">Risk legend</div>
      <ul className="legend-list">
        {items.map((item) => (
          <li key={item.label} className="legend-item">
            <span
              className="legend-swatch"
              style={{ background: item.color }}
              aria-hidden="true"
            />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
