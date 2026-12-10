export const BRAND = {
  amber: "#E8892A",
  brown: "#8B5E34",
  terracotta: "#C97B63",
  sage: "#7C9070",
  rust: "#B5533F",
  tan: "#D8C6A6",
} as const;

export function formatPHP(amount: number, compact = true): string {
  const isNegative = amount < 0;
  const absoluteAmount = Math.abs(amount);
  let formatted: string;

  if (compact) {
    if (absoluteAmount >= 1_000_000) {
      formatted = `₱${(absoluteAmount / 1_000_000).toFixed(1)}M`;
    } else if (absoluteAmount >= 1_000) {
      formatted = `₱${(absoluteAmount / 1_000).toFixed(1)}k`;
    } else {
      formatted = `₱${absoluteAmount.toFixed(0)}`;
    }
  } else {
    formatted = `₱${absoluteAmount.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  return isNegative ? `(${formatted})` : formatted;
}
