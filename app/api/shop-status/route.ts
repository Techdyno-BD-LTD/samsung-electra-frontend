import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { SHOP_STATUS_TAG, fetchShopStatus } from "@/lib/shopStatus";

export const dynamic = "force-dynamic";

/** The live status. Also refreshes the cached pages when they were built with an older one. */
export async function GET() {
  const [live, cached] = await Promise.all([
    fetchShopStatus({ cache: "no-store" }),
    fetchShopStatus({ next: { revalidate: 3600, tags: [SHOP_STATUS_TAG] } }),
  ]);
  if (!live) return NextResponse.json({ success: false }, { status: 502 });
  if (cached?.closed !== live.closed || cached.phone !== live.phone) revalidateTag(SHOP_STATUS_TAG);
  return NextResponse.json({ success: true, data: live });
}
