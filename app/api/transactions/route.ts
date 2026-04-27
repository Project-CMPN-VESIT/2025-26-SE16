import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Transaction from "@/models/Transaction";
import Item from "@/models/Item";
import { requireAuth } from "@/lib/apiAuth";
import { logActivity } from "@/lib/activityLogger";
import { canAccessCategory } from "@/lib/roles";
import { AuthSession } from "@/types";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth;
  const session = auth as AuthSession;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const category = searchParams.get("category");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: Record<string, any> = {};
    if (type && type !== "All") query.type = type;

    let transactions = await Transaction.find(query)
      .populate("item")
      .populate("performedBy", "name email role")
      .sort({ date: -1, createdAt: -1 })
      .lean();

    // Role filter — non-admins only see their category
    if (session.role !== "admin") {
      const allowed = session.role === "staff" ? "Ration" : "Medicine";
      transactions = transactions.filter((t) => {
        const item = t.item as { category?: string };
        return item?.category === allowed;
      });
    } else if (category && category !== "All") {
      transactions = transactions.filter((t) => {
        const item = t.item as { category?: string };
        return item?.category === category;
      });
    }

    return NextResponse.json({ success: true, data: transactions });
  } catch (error) {
    console.error("GET /api/transactions error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth;
  const session = auth as AuthSession;

  try {
    await connectDB();
    const { itemId, type, quantity, date, notes } = await request.json();

    if (!itemId || !type || !quantity) {
      return NextResponse.json({ success: false, error: "itemId, type, and quantity are required" }, { status: 400 });
    }

    const item = await Item.findById(itemId);
    if (!item) return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 });

    // Check role can access this category
    if (!canAccessCategory(session.role, item.category as "Ration" | "Medicine")) {
      return NextResponse.json(
        { success: false, error: `You can only manage ${session.role === "staff" ? "Ration" : "Medicine"} items` },
        { status: 403 }
      );
    }

    const qty = Number(quantity);
    if (type === "OUT" && item.currentStock < qty) {
      return NextResponse.json(
        { success: false, error: `Insufficient stock. Available: ${item.currentStock} ${item.unit}` },
        { status: 400 }
      );
    }

    item.currentStock += type === "IN" ? qty : -qty;
    await item.save();

    const transaction = new Transaction({
      item: itemId,
      type,
      quantity: qty,
      date: date ? new Date(date) : new Date(),
      notes: notes || "",
      performedBy: session.userId,
    });
    await transaction.save();

    await logActivity(
      session, "TRANSACTION", "Transaction",
      `${session.name} recorded ${type === "IN" ? "incoming" : "outgoing"} ${qty} ${item.unit} of ${item.name}`,
      transaction._id.toString()
    );

    const populated = await Transaction.findById(transaction._id)
      .populate("item")
      .populate("performedBy", "name email role")
      .lean();

    return NextResponse.json({ success: true, data: populated }, { status: 201 });
  } catch (error) {
    console.error("POST /api/transactions error:", error);
    return NextResponse.json({ success: false, error: "Failed to create transaction" }, { status: 500 });
  }
}