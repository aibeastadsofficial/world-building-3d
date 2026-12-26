"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, X } from "lucide-react";
import { useShowcaseStore } from "@/store/useShowcaseStore";

export function QuotationModal() {
  const product = useShowcaseStore((s) => s.quotationProduct);
  const openQuotationModal = useShowcaseStore((s) => s.openQuotationModal);
  const upholsteryColorByProduct = useShowcaseStore((s) => s.upholsteryColorByProduct);
  const materialSlugByProduct = useShowcaseStore((s) => s.materialSlugByProduct);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  if (!product) return null;

  const selectedMaterial =
    materialSlugByProduct[product.modelKey] || product.materialSlugs[0] || "";
  const selectedColor =
    upholsteryColorByProduct[product.modelKey] || product.variants[0]?.colorHex || "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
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
          productId: product.id,
          productName: product.name,
          selectedMaterial,
          selectedColor,
          message:
            message ||
            `Requesting bespoke quotation and finish samples for ${product.name}.`,
          source: "3d-quotation-modal",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to submit quotation request.");
        return;
      }
      setSubmittedId(data.enquiry.id);
    } catch {
      setError("Network error while saving your enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  function close() {
    setSubmittedId(null);
    setError(null);
    setMessage("");
    openQuotationModal(null);
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-[#30241C]/70 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#F7F1E7] text-[#222222] rounded-2xl border border-[#A79A88]/40 shadow-2xl max-w-lg w-full p-6 sm:p-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="editorial-kicker">Bespoke Studio Quotation</p>
              <h3 className="mt-1 font-editorial text-2xl text-[#30241C]">
                {product.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close Quotation Form"
              className="p-2 rounded-full border border-[#A79A88]/40 hover:bg-[#E8DFD1]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {submittedId ? (
            <div className="mt-6 py-6 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#62634B] mx-auto" />
              <h4 className="font-editorial text-2xl text-[#30241C]">
                Enquiry Recorded
              </h4>
              <p className="text-sm text-[#777067]">
                Reference ID <span className="font-mono text-[#30241C]">{submittedId.slice(0, 8)}</span>. Our design concierge has saved your selected material ({selectedMaterial}) and will prepare your quotation.
              </p>
              <button
                type="button"
                onClick={close}
                className="px-6 py-2.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.16em] uppercase"
              >
                Return to Showroom
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#E8DFD1]/70 border border-[#A79A88]/30 text-xs">
                <span
                  className="w-5 h-5 rounded-full border border-[#30241C]/30 shrink-0"
                  style={{ backgroundColor: selectedColor }}
                />
                <span>
                  Selected Finish: <strong className="text-[#30241C]">{selectedMaterial}</strong>
                </span>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#777067] mb-1">
                  Full Name *
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
                  placeholder="Your full name"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#777067] mb-1">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
                    placeholder="name@domain.com"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#777067] mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
                    placeholder="+1 ..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#777067] mb-1">
                  Dimensions &amp; Customization Notes *
                </label>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
                  placeholder="Preferred dimensions, delivery city, or upholstery requests..."
                />
              </div>

              {error && (
                <p className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded-lg border border-red-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.18em] uppercase hover:bg-[#795238] transition disabled:opacity-60"
              >
                {submitting ? "Saving Request..." : "Submit Quotation Request"}
              </button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
