import { NextResponse, type NextRequest } from "next/server";
import { fetchShopStatus } from "@/lib/shopStatus";

/** Sends visitors home from the ordering pages while the shop is closed. Payment result pages stay reachable. */
export async function middleware(req: NextRequest) {
  const status = await fetchShopStatus({ cache: "no-store" });
  if (!status?.closed) return NextResponse.next();

  // Behind the server's proxy req.url is "http://localhost:3000", so the real address comes from the headers.
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || req.nextUrl.host;
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0].trim() || req.nextUrl.protocol.replace(":", "");
  return NextResponse.redirect(`${proto}://${host}/`);
}

export const config = {
  matcher: ["/cart", "/checkout", "/gift-voucher", "/bidding/:path*"],
};
