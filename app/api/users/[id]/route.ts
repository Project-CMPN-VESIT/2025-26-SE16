import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireRole } from "@/lib/apiAuth";
import { logActivity } from "@/lib/activityLogger";
import { AuthSession } from "@/types";

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireRole(request, ["admin"]);
  if (auth instanceof NextResponse) return auth;

  try {
    await connectDB();
    const body = await request.json();
    const { name, role, isActive, password } = body;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;

    // Password needs the pre-save hook — use save()
    if (password) {
      const user = await User.findById(params.id);
      if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
      Object.assign(user, updateData);
      user.password = password;
      await user.save();
      await logActivity(auth as AuthSession, "UPDATE", "User", `Updated user: ${user.name}`, params.id);
      return NextResponse.json({ success: true, data: user });
    }

    const user = await User.findByIdAndUpdate(params.id, updateData, { new: true, runValidators: true }).lean();
    if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    await logActivity(auth as AuthSession, "UPDATE", "User", `Updated user: ${user.name}`, params.id);
    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error("PUT /api/users/[id] error:", error);
    return NextResponse.json({ success: false, error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireRole(request, ["admin"]);
  if (auth instanceof NextResponse) return auth;

  if ((auth as AuthSession).userId === params.id) {
    return NextResponse.json({ success: false, error: "You cannot delete your own account" }, { status: 400 });
  }

  try {
    await connectDB();
    const user = await User.findByIdAndDelete(params.id);
    if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    await logActivity(auth as AuthSession, "DELETE", "User", `Deleted user: ${user.name} (${user.email})`);
    return NextResponse.json({ success: true, message: "User deleted" });
  } catch (error) {
    console.error("DELETE /api/users/[id] error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete user" }, { status: 500 });
  }
}