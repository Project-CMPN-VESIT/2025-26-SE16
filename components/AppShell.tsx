"use client";

import { useAuth } from "@/components/providers/AuthContext";
import Navbar from "./Navbar";
import { Loader2 } from "lucide-react";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="max-w-screen-xl mx-auto px-4 py-6">{children}</main>
    </>
  );
}