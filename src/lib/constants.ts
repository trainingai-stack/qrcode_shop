export const DEFAULT_SHOP_ID = 1;

export function toNumber(value: unknown, fallback = 0): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function formatMoney(value: number): string {
  return value.toFixed(2);
}
