import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireRole } from "@/lib/apiAuth";
import { logActivity } from "@/lib/activityLogger";
import { AuthSession } from "@/types";

export async function GET(request: NextRequest) {
  const auth = await requireRole(request, ["admin"]);
  if (auth instanceof NextResponse) return auth;

  await connectDB();
  const users = await User.find({}).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ success: true, data: users });
}

export async function POST(request: NextRequest) {
  const auth = await requireRole(request, ["admin"]);
  if (auth instanceof NextResponse) return auth;

  try {
    await connectDB();
    const { name, email, password, role } = await request.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ success: false, error: "All fields are required" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ success: false, error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json({ success: false, error: "A user with this email already exists" }, { status: 409 });
    }

    const user = new User({ name, email, password, role, isActive: true });
    await user.save();

    await logActivity(
      auth as AuthSession,
      "CREATE",
      "User",
      `Admin created new user: ${name} (${email}) with role: ${role}`,
      user._id.toString()
    );

    return NextResponse.json({ success: true, data: user }, { status: 201 });
  } catch (error) {
    console.error("POST /api/users error:", error);
    return NextResponse.json({ success: false, error: "Failed to create user" }, { status: 500 });
  }
}