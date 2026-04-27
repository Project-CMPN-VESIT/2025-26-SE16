import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const userCount = await User.countDocuments();
    if (userCount > 0) {
      return NextResponse.json(
        { success: false, error: "Setup already completed. Please log in." },
        { status: 409 }
      );
    }

    const { name, email, password } = await request.json();
    if (!name || !email || !password) {
      return NextResponse.json({ success: false, error: "All fields are required" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const user = new User({
      name,
      email: email.toLowerCase(),
      password,
      role: "admin",
      isActive: true,
    });
    await user.save();

    return NextResponse.json({
      success: true,
      data: { message: "Admin account created. Please sign in." },
    });
  } catch (error) {
    console.error("POST /api/auth/bootstrap error:", error);
    return NextResponse.json({ success: false, error: "Failed to create admin account" }, { status: 500 });
  }
}
