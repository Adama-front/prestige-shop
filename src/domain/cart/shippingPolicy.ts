export const REDUCED_SHIPPING_THRESHOLD = 10_000;
export const FREE_SHIPPING_THRESHOLD = 20_000;
export const DEFAULT_SHIPPING_COST = 2_000;

export const calculateShippingCost = (
  subtotalXof: number,
  standardShippingCost = DEFAULT_SHIPPING_COST
): number => {
  if (!Number.isSafeInteger(subtotalXof) || subtotalXof < 0) return 0;
  const baseCost = Number.isSafeInteger(standardShippingCost) && standardShippingCost >= 0
    ? standardShippingCost
    : DEFAULT_SHIPPING_COST;
  if (subtotalXof >= FREE_SHIPPING_THRESHOLD) return 0;
  if (subtotalXof >= REDUCED_SHIPPING_THRESHOLD) {
    return Math.round(baseCost / 2);
  }
  return baseCost;
};
