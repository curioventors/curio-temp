"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import type { ContactConfig } from "@/types";
import { isValidEmail, isValidIndianPhone } from "@/lib/format";
import { PageShell, Reveal } from "@/components/motion/MotionPrimitives";

export function ContactClient({ contact }: { contact: ContactConfig }) {
  const [enquiryType, setEnquiryType] = useState<"contact" | "workshop">("contact");
  const [institutionName, setInstitutionName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [workshopInterest, setWorkshopInterest] = useState("Robotics & STEM Collaboration");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);

    if (enquiryType === "workshop" && institutionName.trim().length < 2) {
      setError("Please enter your school or college name.");
      return;
    }
    if (contactPerson.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setError("Please enter a valid 10-digit Indian phone number.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Please enter a message of at least 10 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: enquiryType,
          institutionName: enquiryType === "workshop" ? institutionName : "",
          contactPerson,
          email,
          phone,
          workshopInterest: enquiryType === "workshop" ? workshopInterest : "",
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
      } else {
        setSubmitted(true);
        setInstitutionName("");
        setContactPerson("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Reveal className="max-w-2xl space-y-3">
        <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
          Get in Touch
        </p>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Contact CurioVentors
        </h1>
        <p className="text-sm text-zinc-400 sm:text-base">
          Reach out for product guidance, bulk institutional orders, or school &amp; college workshop collaborations.
        </p>
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Contact Details Card */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-white">
                Direct Channels
              </h2>
              {contact.isPlaceholder && (
                <span className="rounded-full border border-[#FF6B1A]/35 bg-[#FF6B1A]/10 px-2.5 py-1 font-mono-tech text-[10px] uppercase text-[#FF6B1A]">
                  Editable in Admin
                </span>
              )}
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-[#FF6B1A] shrink-0" />
                <div>
                  <p className="font-mono-tech text-xs text-zinc-500 uppercase">Email</p>
                  <p className="text-zinc-200">{contact.emailPlaceholder}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-[#FF6B1A] shrink-0" />
                <div>
                  <p className="font-mono-tech text-xs text-zinc-500 uppercase">Phone</p>
                  <p className="text-zinc-200">{contact.phonePlaceholder}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-[#FF6B1A] shrink-0" />
                <div>
                  <p className="font-mono-tech text-xs text-zinc-500 uppercase">Coverage</p>
                  <p className="text-zinc-300">{contact.locationNote}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <a
                href={contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6B1A] px-4 py-3 text-xs font-semibold text-black transition hover:bg-[#FF7E38]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Us
              </a>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
              >
                <Instagram className="h-4 w-4 text-[#FF6B1A]" />
                {contact.instagramHandle}
              </a>
            </div>
          </div>
        </div>

        {/* Contact & Institution Enquiry Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-white/10 bg-[#131318] p-6 sm:p-8 space-y-5"
            noValidate
          >
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEnquiryType("contact")}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  enquiryType === "contact"
                    ? "bg-[#FF6B1A] text-black font-semibold"
                    : "border border-white/10 bg-black/30 text-zinc-300"
                }`}
              >
                General Contact
              </button>
              <button
                type="button"
                onClick={() => setEnquiryType("workshop")}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  enquiryType === "workshop"
                    ? "bg-[#FF6B1A] text-black font-semibold"
                    : "border border-white/10 bg-black/30 text-zinc-300"
                }`}
              >
                Institution Collaboration Enquiry
              </button>
            </div>

            {enquiryType === "workshop" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Institution Name *
                  </label>
                  <input
                    type="text"
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    placeholder="School / College Name"
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Workshop Focus
                  </label>
                  <input
                    type="text"
                    value={workshopInterest}
                    onChange={(e) => setWorkshopInterest(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Your Name *
                </label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="Full Name"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Message *
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your hardware question, bulk kit requirement, or institutional workshop plan..."
                required
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-200">
                {error}
              </div>
            )}

            {submitted && (
              <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                <span>Message received! We have logged it for the CurioVentors team.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-[#FF7E38] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Send Message
            </button>
          </form>
        </div>
      </div>
    </PageShell>
  );
}
