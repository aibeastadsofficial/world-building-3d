"use client";

import React, { useState } from "react";
import { CheckCircle2, Upload, FileText } from "lucide-react";
import { buildWhatsAppHref } from "@/lib/notifications";

interface ConsultationFormProps {
  whatsappNumber?: string;
}

export function ConsultationForm({ whatsappNumber = "" }: ConsultationFormProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [propertyType, setPropertyType] = useState("Luxury Apartment");
  const [estimatedBudget, setEstimatedBudget] = useState("Custom / To Discuss");
  const [preferredDate, setPreferredDate] = useState("");
  const [requirements, setRequirements] = useState("");
  const [additionalMessage, setAdditionalMessage] = useState("");
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);
  const [files, setFiles] = useState<File[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    id: string;
    preferredDate: string;
    emailNotificationStatus: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("phone", phone);
      formData.append("email", email);
      formData.append("projectLocation", projectLocation);
      formData.append("propertyType", propertyType);
      formData.append("estimatedBudget", estimatedBudget);
      formData.append("preferredDate", preferredDate);
      formData.append("requirements", requirements);
      formData.append("additionalMessage", additionalMessage);
      formData.append("whatsappOptIn", String(whatsappOptIn));
      files.forEach((f) => formData.append("files", f));

      const res = await fetch("/api/consultations", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.consultation?.id) {
        setError(data.error || "Unable to save consultation booking.");
        return;
      }

      // Only display confirmation AFTER backend confirms persistence
      setConfirmedBooking({
        id: data.consultation.id,
        preferredDate: data.consultation.preferredDate,
        emailNotificationStatus: data.consultation.emailNotificationStatus,
      });
    } catch {
      setError("Network error while confirming your booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappHref = whatsappNumber
    ? buildWhatsAppHref(
        whatsappNumber,
        `Hello Absolute Interiors, I have just booked a consultation (${confirmedBooking?.id?.slice(0, 8) ?? ""}) for ${projectLocation}.`
      )
    : null;

  if (confirmedBooking) {
    return (
      <div className="bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 p-8 sm:p-10 text-center space-y-4 shadow-sm">
        <CheckCircle2 className="w-12 h-12 text-[#62634B] mx-auto" />
        <p className="editorial-kicker">Booking Confirmed in Studio Registry</p>
        <h3 className="font-editorial text-3xl text-[#30241C]">
          Thank You, {fullName}
        </h3>
        <p className="text-sm text-[#777067] max-w-md mx-auto">
          Your consultation request for <strong className="text-[#30241C]">{confirmedBooking.preferredDate}</strong> has been stored securely (Reference:{" "}
          <span className="font-mono text-[#30241C]">{confirmedBooking.id.slice(0, 8)}</span>).
        </p>
        <div className="pt-3 flex flex-wrap justify-center gap-3">
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-full bg-[#62634B] text-[#F7F1E7] text-xs tracking-[0.16em] uppercase"
            >
              Continue on WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              setConfirmedBooking(null);
              setRequirements("");
              setAdditionalMessage("");
              setFiles([]);
            }}
            className="px-5 py-2.5 rounded-full border border-[#A79A88]/50 text-[#30241C] text-xs tracking-[0.16em] uppercase"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 p-6 sm:p-9 space-y-5 shadow-sm"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#777067] mb-1.5">
            Full Name *
          </label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
            placeholder="Full name"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#777067] mb-1.5">
            Phone Number *
          </label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
            placeholder="+1 (555) ..."
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#777067] mb-1.5">
            Email Address *
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
            placeholder="client@domain.com"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#777067] mb-1.5">
            Project Location *
          </label>
          <input
            required
            value={projectLocation}
            onChange={(e) => setProjectLocation(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
            placeholder="City / Neighbourhood"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#777067] mb-1.5">
            Property Type *
          </label>
          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
          >
            <option>Luxury Apartment</option>
            <option>Private Villa / Residence</option>
            <option>Penthouse</option>
            <option>Commercial / Hospitality</option>
            <option>Corporate Office</option>
            <option>Custom Furniture Only</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#777067] mb-1.5">
            Estimated Budget *
          </label>
          <select
            value={estimatedBudget}
            onChange={(e) => setEstimatedBudget(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
          >
            <option>Custom / To Discuss</option>
            <option>$25,000 – $60,000</option>
            <option>$60,000 – $150,000</option>
            <option>$150,000 – $350,000</option>
            <option>$350,000+</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#777067] mb-1.5">
            Preferred Date *
          </label>
          <input
            required
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#777067] mb-1.5">
          Interior Design Requirements *
        </label>
        <textarea
          required
          rows={3}
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
          placeholder="Rooms in scope, bespoke furniture needs, timeline, or preferred material palette..."
        />
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#777067] mb-1.5">
          Additional Message
        </label>
        <textarea
          rows={2}
          value={additionalMessage}
          onChange={(e) => setAdditionalMessage(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/50 text-sm focus:outline-none focus:border-[#795238]"
          placeholder="Optional architectural notes or preferred time window..."
        />
      </div>

      {/* Floor Plan / Reference Image Upload */}
      <div>
        <label className="block text-[11px] uppercase tracking-[0.16em] text-[#777067] mb-1.5">
          Upload Floor Plans or Reference Images (PDF, PNG, JPG, WEBP)
        </label>
        <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-[#795238]/50 bg-[#F2EBDD]/60 cursor-pointer hover:bg-[#E8DFD1]/60 transition">
          <span className="inline-flex items-center gap-2 text-xs text-[#30241C]">
            <Upload className="w-4 h-4 text-[#795238]" />
            {files.length > 0
              ? `${files.length} file(s) selected`
              : "Choose floor plan or mood reference files (max 10 MB each)"}
          </span>
          <input
            type="file"
            multiple
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            className="hidden"
            onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          />
        </label>
        {files.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {files.map((f) => (
              <span
                key={f.name}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8DFD1] text-[11px] text-[#30241C]"
              >
                <FileText className="w-3 h-3" />
                {f.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <label className="flex items-center gap-2.5 text-xs text-[#777067] cursor-pointer">
        <input
          type="checkbox"
          checked={whatsappOptIn}
          onChange={(e) => setWhatsappOptIn(e.target.checked)}
          className="rounded border-[#A79A88]"
        />
        I would also like to receive consultation follow-up via WhatsApp (where configured).
      </label>

      {error && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-xl">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.18em] uppercase hover:bg-[#795238] transition disabled:opacity-60"
      >
        {submitting ? "Confirming & Saving Consultation..." : "Confirm Private Consultation"}
      </button>
    </form>
  );
}
