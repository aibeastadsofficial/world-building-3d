"use client";

import React, { useState } from "react";
import Link from "next/link";
import { KeyRound, Loader2 } from "lucide-react";

export default function PasswordRecoverPage() {
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const requestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setMessage(data.message);
      if (data.devToken) {
        setToken(data.devToken);
      }
      setStep("reset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  const applyReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset", token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Reset failed");
      setMessage(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 pt-28 pb-16">
      <div className="w-full max-w-md rounded-3xl wb-card p-8 space-y-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#7C3AED]/20 text-[#00D9FF]">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#00D9FF]">
              ACCOUNT SECURITY
            </p>
            <h1 className="font-heading text-2xl font-bold text-[var(--wb-text-primary)]">
              Password Recovery
            </h1>
          </div>
        </div>

        {message && (
          <div className="rounded-xl border border-[#00D9FF]/40 bg-[#00D9FF]/10 p-3 text-xs text-[#00D9FF]">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {step === "request" ? (
          <form onSubmit={requestReset} className="space-y-4">
            <input
              type="email"
              required
              placeholder="Enter your account email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#2563FF] py-3 text-xs font-semibold text-white"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Send Recovery Token
            </button>
          </form>
        ) : (
          <form onSubmit={applyReset} className="space-y-4">
            <input
              type="text"
              required
              placeholder="Recovery Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm font-mono"
            />
            <input
              type="password"
              required
              placeholder="New Password (8+ characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#2563FF] py-3 text-xs font-semibold text-white"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </button>
          </form>
        )}

        <div className="flex justify-between text-xs text-[var(--wb-text-secondary)] border-t border-[var(--wb-border)] pt-4">
          <Link href="/client/login" className="hover:text-[#00D9FF]">Client Login</Link>
          <Link href="/admin/login" className="hover:text-[#00D9FF]">Admin Login</Link>
        </div>
      </div>
    </div>
  );
}
