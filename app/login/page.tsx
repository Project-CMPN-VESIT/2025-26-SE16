"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthContext";
import { Home, Eye, EyeOff, Loader2, Shield } from "lucide-react";

export default function LoginPage() {
  const { session, refresh } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [setupNeeded, setSetupNeeded] = useState<boolean | null>(null);
  const [setupForm, setSetupForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (session) router.push("/");
  }, [session, router]);

  useEffect(() => {
    fetch("/api/auth/setup-status")
      .then((r) => r.json())
      .then((data) => setSetupNeeded(!data?.data?.hasUsers))
      .catch(() => setSetupNeeded(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      await refresh();
      router.push("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (setupForm.password !== setupForm.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const bootstrapRes = await fetch("/api/auth/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: setupForm.name,
          email: setupForm.email,
          password: setupForm.password,
        }),
      });
      const bootstrapData = await bootstrapRes.json();
      if (!bootstrapData.success) throw new Error(bootstrapData.error);

      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: setupForm.email, password: setupForm.password }),
      });
      const loginData = await loginRes.json();
      if (!loginData.success) throw new Error(loginData.error || "Login failed");

      await refresh();
      router.push("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Setup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-800 to-blue-600 px-8 py-8 text-white text-center">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Home className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold">Vishranti Ghar Foundation</h1>
            <p className="text-blue-200 text-sm mt-1">Senior Citizen Caring Centre, Thane</p>
            <p className="text-blue-100 text-xs mt-2 font-medium tracking-wide uppercase">
              Inventory Management System
            </p>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            <h2 className="text-lg font-semibold text-gray-800 mb-6">
              {setupNeeded ? "Create your first admin account" : "Sign in to your account"}
            </h2>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-5 flex items-center gap-2">
                <Shield className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={setupNeeded ? handleBootstrap : handleSubmit} className="space-y-5">
              {setupNeeded && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={setupForm.name}
                    onChange={(e) => setSetupForm({ ...setupForm, name: e.target.value })}
                    placeholder="Admin name"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={setupNeeded ? setupForm.email : form.email}
                  onChange={(e) =>
                    setupNeeded
                      ? setSetupForm({ ...setupForm, email: e.target.value })
                      : setForm({ ...form, email: e.target.value })
                  }
                  placeholder="you@vishranti.org"
                  autoComplete="email"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"}
                    required
                    value={setupNeeded ? setupForm.password : form.password}
                    onChange={(e) =>
                      setupNeeded
                        ? setSetupForm({ ...setupForm, password: e.target.value })
                        : setForm({ ...form, password: e.target.value })
                    }
                    placeholder="••••••••"
                    autoComplete={setupNeeded ? "new-password" : "current-password"}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {setupNeeded && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
                  <input
                    type={showPw ? "text" : "password"}
                    required
                    value={setupForm.confirmPassword}
                    onChange={(e) => setSetupForm({ ...setupForm, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {setupNeeded ? "Creating account..." : "Signing in..."}
                  </>
                ) : (
                  setupNeeded ? "Create Admin Account" : "Sign In"
                )}
              </button>
            </form>

            {!setupNeeded && (
              <p className="text-xs text-gray-500 mt-3">
                Use credentials created by your admin. If this is a fresh setup, refresh this page to create the first admin account.
              </p>
            )}

            {/* Role info */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-xs text-gray-500 font-medium mb-3 uppercase tracking-wide">
                Access levels
              </p>
              <div className="space-y-2">
                {[
                  { role: "Admin", color: "bg-purple-100 text-purple-700", desc: "Full access, user management" },
                  { role: "Staff", color: "bg-green-100 text-green-700", desc: "Ration inventory only" },
                  { role: "Caretaker", color: "bg-blue-100 text-blue-700", desc: "Medicine inventory only" },
                ].map(({ role, color, desc }) => (
                  <div key={role} className="flex items-center gap-3">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${color} w-20 text-center`}>
                      {role}
                    </span>
                    <span className="text-xs text-gray-500">{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-blue-200 text-xs mt-4">
          Contact your Admin to get access
        </p>
      </div>
    </div>
  );
}