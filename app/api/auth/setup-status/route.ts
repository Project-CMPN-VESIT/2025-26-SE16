import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function GET() {
  try {
    await connectDB();
    const userCount = await User.countDocuments();
    return NextResponse.json({ success: true, data: { hasUsers: userCount > 0 } });
  } catch (error) {
    console.error("GET /api/auth/setup-status error:", error);
    return NextResponse.json({ success: false, error: "Failed to check setup status" }, { status: 500 });
  }
}
