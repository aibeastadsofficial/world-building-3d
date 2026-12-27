"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, UserCheck } from "lucide-react";

export default function ClientLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/client/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, fullName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign in failed");
      router.push("/client");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-6 pt-28 pb-16">
      <div className="w-full max-w-md rounded-3xl wb-card p-8 space-y-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#00D9FF]/15 text-[#00D9FF]">
            <UserCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#00D9FF]">
              CLIENT PORTAL
            </p>
            <h1 className="font-heading text-2xl font-bold text-[var(--wb-text-primary)]">
              {mode === "login" ? "Client Sign In" : "Create Client Account"}
            </h1>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 rounded-full py-2 text-xs font-medium ${
              mode === "login" ? "bg-[#2563FF] text-white" : "border border-[var(--wb-border)]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 rounded-full py-2 text-xs font-medium ${
              mode === "register" ? "bg-[#2563FF] text-white" : "border border-[var(--wb-border)]"
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
              />
            </div>
          )}
          <div>
            <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@horizonconcept.example"
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563FF] to-[#7C3AED] py-3 text-xs font-semibold text-white"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "Enter Client Portal" : "Create Portal Account"}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-[var(--wb-text-secondary)] border-t border-[var(--wb-border)] pt-4">
          <Link href="/auth/recover" className="hover:text-[#00D9FF]">
            Recover Password
          </Link>
          <Link href="/admin/login" className="hover:text-[#00D9FF]">
            Admin Login →
          </Link>
        </div>
      </div>
    </div>
  );
}
