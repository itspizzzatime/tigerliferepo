type StatTileProps = {
  label: string;
  value: string | number;
  tone?: "brand" | "positive" | "negative" | "neutral";
  loading?: boolean;
};

export default function StatTile({
  label,
  value,
  tone = "brand",
  loading = false,
}: StatTileProps) {
  const toneStyles = {
    brand: {
      value: "#6F4A22",
    },
    positive: {
      value: "#4F5F47",
    },
    negative: {
      value: "#96432F",
    },
    neutral: {
      value: "#6F4A22",
    },
  }[tone];
  return (
    <div className="dashboard-kpi">
      <span className="dashboard-kpi-label">{label}</span>
      {loading ? (
        <span className="dashboard-kpi-value" aria-label="Loading">
          …
        </span>
      ) : (
        <span className="dashboard-kpi-value" style={{ color: toneStyles.value }}>
          {value}
        </span>
      )}
    </div>
  );
}
