import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/apiAuth";

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session) return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
  return NextResponse.json({ success: true, data: session });
}

export async function POST(request: NextRequest) {
  return GET(request);
}