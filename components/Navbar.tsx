"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ArrowLeftRight, Home, Users, Activity, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { ROLE_LABELS, ROLE_COLORS } from "@/lib/roles";
import { useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const { session, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "staff", "caretaker"] },
    { href: "/inventory", label: "Inventory", icon: Package, roles: ["admin", "staff", "caretaker"] },
    { href: "/transactions", label: "Transactions", icon: ArrowLeftRight, roles: ["admin", "staff", "caretaker"] },
    { href: "/admin/users", label: "Users", icon: Users, roles: ["admin"] },
    { href: "/admin/activity", label: "Activity", icon: Activity, roles: ["admin"] },
  ];

  const visibleNav = navItems.filter((n) => session && n.roles.includes(session.role));

  if (!session) return null;

  return (
    <nav className="bg-[#1e40af] text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <div className="font-bold text-sm leading-tight">Vishranti Ghar Foundation</div>
              <div className="text-xs text-blue-200 leading-tight">Inventory System</div>
            </div>
          </div>

          {/* Nav Links */}
          <div className="flex items-center gap-0.5">
            {visibleNav.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive ? "bg-white text-[#1e40af] shadow" : "text-blue-100 hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden md:inline">{label}</span>
                </Link>
              );
            })}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 hover:bg-white/10 rounded-lg px-3 py-2 transition-colors"
            >
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-sm font-bold">
                {session.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-sm font-medium leading-tight">{session.name}</div>
                <div className="text-xs text-blue-200 leading-tight">{ROLE_LABELS[session.role]}</div>
              </div>
              <ChevronDown className="w-4 h-4 text-blue-200" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 z-20 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-800">{session.name}</p>
                    <p className="text-xs text-gray-500">{session.email}</p>
                    <span className={`inline-block mt-1.5 text-xs px-2.5 py-0.5 rounded-full border font-medium ${ROLE_COLORS[session.role]}`}>
                      {ROLE_LABELS[session.role]}
                    </span>
                  </div>
                  <button
                    onClick={() => { setMenuOpen(false); logout(); }}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}