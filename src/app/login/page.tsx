"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, Chrome } from "lucide-react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase-client";
export default function CustomerLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Authentication is not configured yet. Please set Supabase environment variables.");
      return;
    }
    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    window.location.href = "/account";
  };
  const [signedInAs, setSignedInAs] = useState<string | null>(null);

  useEffect(() => {
    getSupabaseBrowserClient()
      ?.auth.getUser()
      .then(({ data }) => setSignedInAs(data.user?.email ?? null));
  }, []);

  const handleSignOut = async () => {
    await getSupabaseBrowserClient()?.auth.signOut();
    setSignedInAs(null);
  };

  const handleGoogleLogin = async () => {
    setError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Google Sign-In is not configured yet. Please set Supabase environment variables.");
      return;
    }
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (oauthError) {
      setError(oauthError.message);
    }
  };
  return (
    <div className="min-h-screen bg-[#08080A] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#131318] p-8 rounded-3xl border border-white/10"
      >
        <h1 className="text-2xl font-display font-bold text-white mb-2">Welcome Back</h1>
        <p className="text-zinc-400 mb-8">Sign in to view your orders and shop faster.</p>
        {signedInAs && (
          <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            Signed in as {signedInAs}.{" "}
            <a href="/account" className="underline">My orders</a>{" · "}
            <button type="button" onClick={handleSignOut} className="underline">Sign out</button>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-3 bg-white text-black py-3 rounded-full font-semibold hover:bg-zinc-200 transition mb-6"
        >
          <Chrome className="h-5 w-5" />
          Continue with Google
        </button>
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-zinc-500 text-xs uppercase font-mono-tech">or</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>
        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-zinc-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#08080A] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white focus:border-[#FF6B1A] outline-none"
                placeholder="name@example.com"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-zinc-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#08080A] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white focus:border-[#FF6B1A] outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#FF6B1A] text-black py-3 rounded-full font-semibold hover:bg-[#FF7E38] transition mt-6 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
        <p className="text-center text-zinc-400 text-sm mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-[#FF6B1A] hover:underline">
            Create one
          </Link>
        </p>
      </motion.div>
    </div>
  );
}