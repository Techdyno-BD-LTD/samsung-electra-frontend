/** Admin > General Settings > "E-Commerce Module". When closed, products can be seen but not ordered. */
export type ShopStatus = { closed: boolean; phone: string };

export const SHOP_STATUS_TAG = "shop-status";
export const SHOP_OPEN: ShopStatus = { closed: false, phone: "" };

/** Server only. Returns null when the backend cannot be reached. */
export async function fetchShopStatus(cache: RequestInit): Promise<ShopStatus | null> {
  try {
    const res = await fetch(`${process.env.API_BASE_URL}/api/v2/shop-status`, {
      headers: { "x-system-key": process.env.API_SYSTEM_KEY || "" },
      signal: AbortSignal.timeout(5000),
      ...cache,
    });
    if (!res.ok) return null;
    const { data } = await res.json();
    return { closed: data?.closed === true, phone: String(data?.phone ?? "") };
  } catch {
    return null;
  }
}

/** Pages that only exist for ordering. Keep in step with the matcher in middleware.ts. */
export function isShopPath(href?: string | null): boolean {
  return /^(?:https?:\/\/[^/]+)?\/(?:cart|checkout|gift-voucher|bidding)(?:[/?#]|$)/i.test((href ?? "").trim());
}
