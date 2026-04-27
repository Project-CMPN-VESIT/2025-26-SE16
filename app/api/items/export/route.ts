import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Item from "@/models/Item";
import { requireRole } from "@/lib/apiAuth";

export async function GET(request: NextRequest) {
  const auth = await requireRole(request, ["admin"]);
  if (auth instanceof NextResponse) return auth;

  await connectDB();
  const items = await Item.find({}).lean();
  const now = new Date();

  const headers = ["Item Name", "Category", "Current Stock", "Unit", "Threshold", "Expiry Date", "Status"];
  const rows = items.map((item) => {
    let status = "OK";
    if (item.currentStock < item.threshold) status = "Low Stock";
    if (item.expiryDate) {
      const expiry = new Date(item.expiryDate);
      const daysLeft = Math.ceil((expiry.getTime() - now.getTime()) / 86400000);
      if (daysLeft <= 0) status = "Expired";
      else if (daysLeft <= 30) status = "Near Expiry";
    }
    return [item.name, item.category, item.currentStock, item.unit, item.threshold,
      item.expiryDate ? new Date(item.expiryDate).toISOString().split("T")[0] : "—", status];
  });

  const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="inventory-${now.toISOString().split("T")[0]}.csv"`,
    },
  });
}