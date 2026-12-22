export const runtime = 'edge';

"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, ShieldAlert } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devHintEmail, setDevHintEmail] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/me")
      .then(async (res) => {
        if (res.ok) {
          router.replace("/admin");
          return;
        }
        const data = await res.json();
        if (data?.usingDevFallback && data?.devHintEmail) {
          setDevHintEmail(data.devHintEmail);
        }
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error during login.");
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-white/10 bg-[#131318] p-8 shadow-2xl space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo size="sm" href="/" />
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6B1A]/35 bg-[#FF6B1A]/10 px-3 py-1 font-mono-tech text-[11px] uppercase tracking-wider text-[#FF6B1A]">
            <Lock className="h-3 w-3" />
            Protected Admin Portal
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            CurioVentors Admin Sign In
          </h1>
          <p className="text-xs text-zinc-400">
            Authorized personnel only. Manage products, orders, workshops, gallery, and site content.
          </p>
        </div>

        {devHintEmail && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
            <span>
              Local dev fallback active because <code>ADMIN_PASSWORD</code> is not set in <code>.env.local</code>. Email: <code>{devHintEmail}</code> (set <code>ADMIN_EMAIL</code> &amp; <code>ADMIN_PASSWORD</code> in <code>.env.local</code> before deploying).
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="admin@curioventors.local"
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-[#FF7E38] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In to Dashboard
          </button>
        </form>
      </div>
    </main>
  );
}
