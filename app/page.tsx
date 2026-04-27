"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Wheat,
  Pill,
  AlertTriangle,
  Clock,
  TrendingUp,
  BarChart2,
  TrendingDown,
  TrendingUp as TrendingUpIcon,
  Loader2,
  Lock,
} from "lucide-react";

import { DashboardData, ITransaction, IItem } from "@/types";
import CategoryBadge from "@/components/CategoryBadge";
import AppShell from "@/components/AppShell";
import { useAuth } from "@/components/providers/AuthContext";

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  sub: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className={`bg-white rounded-xl border-l-4 ${color} p-5 shadow-sm`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
          <p className="text-xs text-gray-400 mt-1">{sub}</p>
        </div>
        <div className="p-2 rounded-lg bg-gray-50">
          <Icon className="w-6 h-6 text-gray-400" />
        </div>
      </div>
    </div>
  );
}

function TransactionTypeBadge({ type }: { type: "IN" | "OUT" }) {
  return type === "IN" ? (
    <span className="inline-flex items-center gap-1 text-green-600 font-semibold text-sm">
      <TrendingUpIcon className="w-4 h-4" />
      In
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-red-500 font-semibold text-sm">
      <TrendingDown className="w-4 h-4" />
      Out
    </span>
  );
}

export default function DashboardPage() {
  const { session, loading: authLoading } = useAuth();
  const router = useRouter();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!session) {
      setUnauthorized(true);
      setLoading(false);
      return;
    }

    setUnauthorized(false);
    fetch("/api/dashboard")
      .then(async (r) => ({ status: r.status, body: await r.json() }))
      .then((res) => {
        if (res.status === 401) {
          setUnauthorized(true);
          setError(null);
          return;
        }
        if (res.body.success) {
          setData(res.body.data);
          setError(null);
        } else {
          setError(res.body.error || "Failed to load dashboard");
        }
      })
      .catch(() => setError("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, [authLoading, session]);

  if (authLoading || loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </AppShell>
    );
  }

  if (unauthorized) {
    return (
      <AppShell>
        <div className="max-w-lg mx-auto mt-8 bg-white border border-gray-200 rounded-2xl p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800">Login Required</h2>
          <p className="text-gray-600 text-sm mt-2">
            You need to sign in to view the dashboard.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 text-white px-4 py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Go to Login
            </Link>
            <button
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex items-center justify-center rounded-lg border border-gray-300 text-gray-700 px-4 py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700 max-w-xl">
          <p className="font-semibold">Error loading dashboard</p>
          <p className="text-sm mt-1">{error}</p>
          <button
            type="button"
            onClick={() => router.refresh()}
            className="mt-4 inline-flex items-center justify-center rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 transition-colors"
          >
            Try Again
          </button>
        </div>
      </AppShell>
    );
  }

  if (!data) return null;

  // 🔥 ROLE-BASED STATS CONTROL
  const stats = [
    {
      label: "Ration Items",
      value: data.rationCount,
      sub: `${data.rationUnits} units total`,
      icon: Wheat,
      color: "border-green-500",
      show: session?.role !== "caretaker",
    },
    {
      label: "Medicine Items",
      value: data.medicineCount,
      sub: `${data.medicineUnits} units total`,
      icon: Pill,
      color: "border-blue-500",
      show: session?.role !== "staff",
    },
    {
      label: "Low Stock Alerts",
      value: data.lowStockCount,
      sub: "Items below threshold",
      icon: AlertTriangle,
      color: "border-orange-500",
      show: true,
    },
    {
      label: "Near Expiry",
      value: data.nearExpiryCount,
      sub: "Within 30 days",
      icon: Clock,
      color: "border-red-500",
      show: session?.role !== "staff",
    },
    {
      label: "Last 7 Days",
      value: data.last7DaysCount,
      sub: "transactions",
      icon: TrendingUp,
      color: "border-purple-500",
      show: true,
    },
    {
      label: "Last 30 Days",
      value: data.last30DaysCount,
      sub: "transactions",
      icon: BarChart2,
      color: "border-teal-500",
      show: true,
    },
  ].filter((s) => s.show);

  return (
    <AppShell>
      <div className="space-y-6">
        
        {/* HEADER */}
        <div className="flex items-center gap-3">
          <BarChart2 className="w-6 h-6 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
            {session && (
              <p className="text-sm text-gray-500">
                Welcome back, {session.name}
              </p>
            )}
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {stats.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>

        {/* ALERTS */}
        {data.alerts.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-semibold text-gray-800">
                Active Alerts
              </h2>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
              {data.alerts.map((alert, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium ${
                    alert.type === "near_expiry"
                      ? "text-orange-700"
                      : "text-amber-700"
                  }`}
                >
                  {alert.type === "near_expiry" ? (
                    <Clock className="w-4 h-4" />
                  ) : (
                    <AlertTriangle className="w-4 h-4" />
                  )}
                  <span>{alert.message}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRANSACTIONS */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-5 h-5 text-gray-500" />
            <h2 className="text-lg font-semibold text-gray-800">
              Recent Transactions
            </h2>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {["Date", "Item", "Category", "Type", "Qty", "By", "Notes"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {data.recentTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-gray-400">
                        No transactions yet
                      </td>
                    </tr>
                  ) : (
                    data.recentTransactions.map((txn) => {
                      const item = txn.item as IItem;
                      const by = txn.performedBy as { name?: string };

                      return (
                        <tr key={txn._id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-600">
                            {new Date(txn.date).toISOString().split("T")[0]}
                          </td>

                          <td className="px-4 py-3 font-medium text-gray-800">
                            {typeof item === "object" ? item.name : "—"}
                          </td>

                          <td className="px-4 py-3">
                            {typeof item === "object" && (
                              <CategoryBadge category={item.category} size="sm" />
                            )}
                          </td>

                          <td className="px-4 py-3">
                            <TransactionTypeBadge type={txn.type} />
                          </td>

                          <td className="px-4 py-3 font-semibold text-gray-700">
                            {txn.quantity}{" "}
                            {typeof item === "object" ? item.unit : ""}
                          </td>

                          <td className="px-4 py-3 text-gray-500 text-xs">
                            {typeof by === "object" ? by.name : "—"}
                          </td>

                          <td className="px-4 py-3 text-gray-500">
                            {txn.notes || "—"}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </AppShell>
  );
}