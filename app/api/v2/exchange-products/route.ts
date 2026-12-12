import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const backendUrl = process.env.API_BASE_URL || "http://localhost:5000";
    const systemKey = process.env.API_SYSTEM_KEY || "";

    const response = await fetch(`${backendUrl}/api/v2/exchange-products`, {
      headers: {
        "Content-Type": "application/json",
        "x-system-key": systemKey
      },
      cache: 'no-store'
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}
