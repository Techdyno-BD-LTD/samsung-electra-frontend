type StockRules = {
  min_qty?: unknown;
  low_stock_quantity?: unknown;
};

/** Admin "Minimum Purchase Qty". Falls back to 1 when the API does not send it. */
export function getMinQty(product?: StockRules | null): number {
  const value = Math.floor(Number(product?.min_qty));
  return Number.isFinite(value) && value > 1 ? value : 1;
}

/** True when stock is at or below the admin "Low Stock Quantity Warning" (0 turns it off). */
export function isLowStock(qty: number, product?: StockRules | null): boolean {
  const limit = Number(product?.low_stock_quantity);
  return qty > 0 && Number.isFinite(limit) && limit > 0 && qty <= limit;
}

export function getAvailabilityLabel(qty: number, product?: StockRules | null): string {
  if (qty <= 0) return "Out of Stock";
  return isLowStock(qty, product) ? `Only ${qty} left` : "In Stock";
}

/**
 * Link typed in the admin panel -> safe href, or null when it is empty or unusable.
 * Accepts "/stores", "https://..." and "example.com/page".
 */
export function toSafeHref(link?: string | null): string | null {
  const value = String(link ?? "").trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("//")) return `https:${value}`;
  if (value.startsWith("/") || value.startsWith("#")) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null;
  return value.split("/")[0].includes(".") ? `https://${value}` : `/${value}`;
}

type EmiBank = {
  plans?: Array<{ product_price?: number; effective_price?: number; monthly_payable?: number }>;
};

/** EMI plans come for the base price. Recalculate them for a variant that costs more or less. */
export function emiPlansForPrice<T extends EmiBank>(plans: T[], basePrice?: number, price?: number): T[] {
  if (!basePrice || !price || basePrice === price) return plans;
  const scale = (value?: number) => (value === undefined ? value : Number(((value * price) / basePrice).toFixed(2)));
  return plans.map((bank) => ({
    ...bank,
    plans: bank.plans?.map((plan) => ({
      ...plan,
      product_price: scale(plan.product_price),
      effective_price: scale(plan.effective_price),
      monthly_payable: scale(plan.monthly_payable),
    })),
  }));
}
