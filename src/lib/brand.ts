export const BRAND = {
  amber: "#E8892A",
  brown: "#8B5E34",
  terracotta: "#C97B63",
  sage: "#7C9070",
  rust: "#B5533F",
  tan: "#D8C6A6",
} as const;

export function formatPHP(amount: number, compact = true): string {
  if (compact) {
    if (Math.abs(amount) >= 1_000_000) {
      return `₱${(amount / 1_000_000).toFixed(1)}M`;
    }
    if (Math.abs(amount) >= 1_000) {
      return `₱${(amount / 1_000).toFixed(1)}k`;
    }
    return `₱${amount.toFixed(0)}`;
  }
  return `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
