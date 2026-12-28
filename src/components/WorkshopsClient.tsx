"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown,
  Camera,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  Send,
  Users,
} from "lucide-react";
import type { Workshop } from "@/types";
import { isValidEmail, isValidIndianPhone } from "@/lib/format";
import { PageShell, Reveal } from "@/components/motion/MotionPrimitives";

export function WorkshopsClient({ workshops }: { workshops: Workshop[] }) {
  const sp = useSearchParams();
  const initialInterest = sp.get("interest") || workshops[0]?.title || "";

  const [institutionName, setInstitutionName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [workshopInterest, setWorkshopInterest] = useState(initialInterest);
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const selectWorkshopForEnquiry = (title: string) => {
    setWorkshopInterest(title);
    const el = document.getElementById("workshop-enquiry");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);

    if (institutionName.trim().length < 2) {
      setError("Please enter your school or college name.");
      return;
    }
    if (contactPerson.trim().length < 2) {
      setError("Please enter the contact person's name.");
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
      setError("Please provide workshop cohort details or requirements (at least 10 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "workshop",
          institutionName,
          contactPerson,
          email,
          phone,
          workshopInterest,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry.");
      } else {
        setSubmitted(true);
        setInstitutionName("");
        setContactPerson("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setError("Network error submitting enquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Reveal className="max-w-3xl space-y-4">
        <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
          Hands-On Education Programs
        </p>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Workshops Built for Real Engineering.
        </h1>
        <p className="text-base leading-relaxed text-zinc-300">
          CurioVentors partners with schools, colleges, and innovation labs to run practical robotics, drone-building, Arduino, electronics, and STEM learning sessions. Schedules and institutional pricing are tailored on request.
        </p>
      </Reveal>

      {/* Workshop Cards */}
      <div className="mt-12 space-y-8">
        {workshops.map((w, idx) => (
          <Reveal key={w.id} delay={idx * 0.05}>
            <article className="overflow-hidden rounded-3xl border border-white/10 bg-[#131318] transition hover:border-[#FF6B1A]/40">
              <div className="grid lg:grid-cols-12">
                <div className="relative min-h-[240px] border-b border-white/10 bg-[#0A0A0D] lg:col-span-5 lg:border-b-0 lg:border-r">
                  {w.bannerUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={w.bannerUrl}
                      alt={w.title}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full min-h-[240px] flex-col items-center justify-center bg-tech-grid p-8 text-center">
                      <div className="mb-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                        <Camera className="h-6 w-6 text-[#FF6B1A]" />
                      </div>
                      <p className="font-mono-tech text-xs uppercase tracking-widest text-zinc-300">
                        {w.category}
                      </p>
                      <p className="mt-1.5 text-xs text-zinc-500 max-w-xs">
                        Banner photo placeholder — upload actual CurioVentors workshop photography via Admin Dashboard.
                      </p>
                    </div>
                  )}
                  <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/75 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-[#FF6B1A]">
                    {w.category}
                  </span>
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                      {w.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                      {w.description}
                    </p>

                    <div className="mt-6">
                      <p className="font-mono-tech text-xs uppercase tracking-wider text-zinc-500">
                        Skills Students Learn
                      </p>
                      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                        {w.skills.map((skill) => (
                          <li
                            key={skill}
                            className="flex items-start gap-2 text-sm text-zinc-200"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#FF6B1A] shrink-0" />
                            <span>{skill}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                    <div className="flex flex-wrap gap-4 text-xs text-zinc-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-[#FF6B1A]" />
                        {w.duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-[#FF6B1A]" />
                        {w.ageGroup}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => selectWorkshopForEnquiry(w.title)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-[#FF7E38]"
                    >
                      Enquire for Campus
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      {/* School / College Collaboration Enquiry Form */}
      <section
        id="workshop-enquiry"
        className="mt-20 rounded-3xl border border-white/10 bg-[#111115] p-6 sm:p-10"
      >
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6B1A]/35 bg-[#FF6B1A]/10 px-3.5 py-1 font-mono-tech text-[11px] uppercase tracking-wider text-[#FF6B1A]">
              <GraduationCap className="h-3.5 w-3.5" />
              Institution Collaboration
            </div>
            <h2 className="font-display text-3xl font-bold text-white">
              Bring CurioVentors to Your School or College.
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400">
              Share your institution details, target student batch size, and preferred workshop topic. Our team will follow up with custom module structures, kit logistics, and scheduling options.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Institution Name *
                </label>
                <input
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder="ABC Institute of Technology / Public School"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Contact Person *
                </label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="Faculty / Coordinator Name"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Email *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="coordinator@institution.edu"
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
                Workshop Interest *
              </label>
              <select
                value={workshopInterest}
                onChange={(e) => setWorkshopInterest(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
              >
                {workshops.map((w) => (
                  <option key={w.id} value={w.title}>
                    {w.title}
                  </option>
                ))}
                <option value="Custom Multi-Track STEM Lab">
                  Custom Multi-Track STEM Lab
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Message &amp; Cohort Details *
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share expected student count, grade/year, preferred format, and city..."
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
                <span>
                  Enquiry recorded! Our workshops coordinator will review your submission in the Admin Dashboard and get back to you.
                </span>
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
              Submit Collaboration Enquiry
            </button>
          </form>
        </div>
      </section>
    </PageShell>
  );
}
