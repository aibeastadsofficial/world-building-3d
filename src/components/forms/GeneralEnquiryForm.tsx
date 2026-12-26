"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function GeneralEnquiryForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          message,
          source: "contact-page-enquiry",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to send enquiry.");
        return;
      }
      setSavedId(data.enquiry.id);
    } catch {
      setError("Network error submitting enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (savedId) {
    return (
      <div className="p-6 rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/40 text-center space-y-3">
        <CheckCircle2 className="w-9 h-9 text-[#62634B] mx-auto" />
        <h3 className="font-editorial text-2xl text-[#30241C]">Enquiry Saved</h3>
        <p className="text-xs text-[#777067]">
          Reference {savedId.slice(0, 8)} recorded in our studio registry.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 rounded-2xl bg-[#E8DFD1]/70 border border-[#A79A88]/40 space-y-4"
    >
      <h3 className="font-editorial text-2xl text-[#30241C]">Quick Studio Message</h3>
      <input
        required
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        placeholder="Full Name *"
        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E7] border border-[#A79A88]/45 text-sm"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email Address *"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E7] border border-[#A79A88]/45 text-sm"
        />
        <input
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone Number *"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E7] border border-[#A79A88]/45 text-sm"
        />
      </div>
      <textarea
        required
        rows={3}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="How can our architectural or furniture team assist you? *"
        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F1E7] border border-[#A79A88]/45 text-sm"
      />
      {error && <p className="text-xs text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 rounded-full bg-[#795238] text-[#F7F1E7] text-xs tracking-[0.16em] uppercase hover:bg-[#30241C] transition"
      >
        {submitting ? "Sending..." : "Send Enquiry"}
      </button>
    </form>
  );
}
