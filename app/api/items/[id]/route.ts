import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Item from "@/models/Item";
import { requireAuth } from "@/lib/apiAuth";
import { logActivity } from "@/lib/activityLogger";
import { AuthSession } from "@/types";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth;

  await connectDB();
  const item = await Item.findById(params.id).lean();
  if (!item) return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: item });
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth;
  const session = auth as AuthSession;

  if (session.role !== "admin") {
    return NextResponse.json({ success: false, error: "Only admins can edit items" }, { status: 403 });
  }

  try {
    await connectDB();
    const body = await request.json();
    const updateData: Record<string, unknown> = {};
    if (body.name !== undefined) updateData.name = body.name;
    if (body.category !== undefined) updateData.category = body.category;
    if (body.currentStock !== undefined) updateData.currentStock = Number(body.currentStock);
    if (body.unit !== undefined) updateData.unit = body.unit;
    if (body.threshold !== undefined) updateData.threshold = Number(body.threshold);
    if (body.expiryDate !== undefined) updateData.expiryDate = body.expiryDate ? new Date(body.expiryDate) : null;

    const item = await Item.findByIdAndUpdate(params.id, updateData, { new: true, runValidators: true }).lean();
    if (!item) return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 });

    await logActivity(session, "UPDATE", "Item", `Updated item: ${item.name}`, params.id);
    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    console.error("PUT /api/items/[id]:", error);
    return NextResponse.json({ success: false, error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth;
  const session = auth as AuthSession;

  if (session.role !== "admin") {
    return NextResponse.json({ success: false, error: "Only admins can delete items" }, { status: 403 });
  }

  try {
    await connectDB();
    const item = await Item.findByIdAndDelete(params.id);
    if (!item) return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 });

    await logActivity(session, "DELETE", "Item", `Deleted item: ${item.name} (${item.category})`);
    return NextResponse.json({ success: true, message: "Item deleted" });
  } catch (error) {
    console.error("DELETE /api/items/[id]:", error);
    return NextResponse.json({ success: false, error: "Failed to delete" }, { status: 500 });
  }
}