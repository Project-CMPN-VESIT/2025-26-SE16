import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Item from "@/models/Item";
import Transaction from "@/models/Transaction";
import { requireAuth } from "@/lib/apiAuth";
import { Alert, AuthSession } from "@/types";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth;
  const session = auth as AuthSession;

  try {
    await connectDB();
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 86400000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);

    // Category filter based on role
    const categoryFilter = session.role === "staff"
      ? { category: "Ration" }
      : session.role === "caretaker"
      ? { category: "Medicine" }
      : {};

    const items = await Item.find(categoryFilter).lean();

    const rationItems = items.filter((i) => i.category === "Ration");
    const medicineItems = items.filter((i) => i.category === "Medicine");

    const alerts: Alert[] = [];
    let lowStockCount = 0;
    let nearExpiryCount = 0;

    for (const item of items) {
      if (item.currentStock < item.threshold) {
        lowStockCount++;
        alerts.push({
          type: "low_stock",
          item: item.name,
          message: `${item.name} is low — only ${item.currentStock} ${item.unit} left (threshold: ${item.threshold} ${item.unit})`,
          severity: "warning",
        });
      }
      if (item.expiryDate) {
        const expiry = new Date(item.expiryDate);
        if (expiry <= thirtyDaysFromNow && expiry >= now) {
          nearExpiryCount++;
          const daysLeft = Math.ceil((expiry.getTime() - now.getTime()) / 86400000);
          alerts.push({
            type: "near_expiry",
            item: item.name,
            message: `${item.name} expires in ${daysLeft} days (${expiry.toISOString().split("T")[0]})`,
            severity: daysLeft <= 14 ? "danger" : "warning",
          });
        }
      }
    }

    // Transaction counts — filter by category for non-admins
    const txnItemIds = items.map((i) => i._id);
    const txnFilter = session.role !== "admin"
      ? { item: { $in: txnItemIds } }
      : {};

    const [last7DaysCount, last30DaysCount] = await Promise.all([
      Transaction.countDocuments({ ...txnFilter, date: { $gte: sevenDaysAgo } }),
      Transaction.countDocuments({ ...txnFilter, date: { $gte: thirtyDaysAgo } }),
    ]);

    const recentTransactions = await Transaction.find(txnFilter)
      .populate("item")
      .populate("performedBy", "name role")
      .sort({ date: -1, createdAt: -1 })
      .limit(10)
      .lean();

    return NextResponse.json({
      success: true,
      data: {
        rationCount: rationItems.length,
        medicineCount: medicineItems.length,
        rationUnits: rationItems.reduce((s, i) => s + i.currentStock, 0),
        medicineUnits: medicineItems.reduce((s, i) => s + i.currentStock, 0),
        lowStockCount,
        nearExpiryCount,
        last7DaysCount,
        last30DaysCount,
        alerts,
        recentTransactions,
        role: session.role,
      },
    });
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    return NextResponse.json({ success: false, error: "Failed to load dashboard" }, { status: 500 });
  }
}