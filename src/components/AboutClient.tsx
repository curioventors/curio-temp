"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Compass, Cpu, Eye, Flag, Layers, Sparkles } from "lucide-react";
import type { AchievementsConfig } from "@/types";
import { AnimatedCounter, PageShell, Reveal } from "@/components/motion/MotionPrimitives";

const JOURNEY_STEPS = [
  {
    phase: "01 / Spark",
    title: "Born from Hardware Curiosity",
    body: "CurioVentors started with a simple realization: students learn engineering fastest when they hold real microcontrollers, sensors, motors, and soldering irons—not just slides.",
  },
  {
    phase: "02 / First Workshops",
    title: "Into Classrooms & Labs",
    body: "We began conducting intensive hands-on robotics, drone, and Arduino sessions where learners built working hardware prototypes in a single event.",
  },
  {
    phase: "03 / Modular Hardware Kits",
    title: "Designing Build-Ready Kits",
    body: "To extend learning beyond workshop days, we structured modular hardware kits spanning robotics chassis, ESP32 nodes, drones, and STEM blocks.",
  },
  {
    phase: "04 / What's Next",
    title: "Scaling Makers Across India",
    body: "Empowering schools, colleges, and independent builders with accessible robotics hardware, practical curricula, and real innovation challenges.",
  },
];

export function AboutClient({ achievements }: { achievements: AchievementsConfig }) {
  return (
    <PageShell className="overflow-hidden">
      {/* Hero */}
      <section className="border-b border-white/10 bg-[#08080A] bg-tech-grid py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl space-y-5">
            <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
              About CurioVentors
            </p>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.06]">
              Making Technology Accessible Through Hands-On Building.
            </h1>
            <p className="text-base leading-relaxed text-zinc-300 sm:text-lg">
              CurioVentors is a robotics, electronics, STEM education, and hardware innovation company dedicated to turning passive curiosity into tangible engineering skill.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Our Story */}
      <section className="border-b border-white/10 bg-[#0D0D11] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-6 space-y-5">
              <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
                Our Story
              </p>
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                Bridging Theory and Physical Prototyping.
              </h2>
              <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                Too often, students memorize definitions of voltage, PID loops, or microcontrollers without ever debugging a real circuit. CurioVentors was created to flip that model—putting hardware kits, tools, and practical mentorship directly in creators&apos; hands.
              </p>
              <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
                Whether through our institutional workshops or our modular DIY and robotics kits, everything we build follows one principle: you understand technology deeply when you build it yourself.
              </p>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#121216]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/product-esp32-kit.jpg"
                  alt="CurioVentors microcontroller hardware bench"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Philosophy */}
      <section className="border-b border-white/10 bg-[#08080A] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <Reveal delay={0.05}>
              <div className="h-full rounded-3xl border border-white/10 bg-[#131318] p-8 space-y-4">
                <div className="inline-flex rounded-2xl border border-[#FF6B1A]/35 bg-[#FF6B1A]/10 p-3 text-[#FF6B1A]">
                  <Flag className="h-5 w-5" />
                </div>
                <h2 className="font-display text-2xl font-bold text-white">Our Mission</h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Empower students and makers across schools and colleges to build real robotics, drone, and embedded electronics systems through accessible kits and guided workshops.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="h-full rounded-3xl border border-white/10 bg-[#131318] p-8 space-y-4">
                <div className="inline-flex rounded-2xl border border-[#FF6B1A]/35 bg-[#FF6B1A]/10 p-3 text-[#FF6B1A]">
                  <Eye className="h-5 w-5" />
                </div>
                <h2 className="font-display text-2xl font-bold text-white">Our Vision</h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Cultivate a generation of confident hardware builders and systems thinkers who treat technology not as a black box, but as a creative canvas.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="h-full rounded-3xl border border-white/10 bg-[#131318] p-8 space-y-4">
                <div className="inline-flex rounded-2xl border border-[#FF6B1A]/35 bg-[#FF6B1A]/10 p-3 text-[#FF6B1A]">
                  <Compass className="h-5 w-5" />
                </div>
                <h2 className="font-display text-2xl font-bold text-white">Our Philosophy</h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Build. Learn. Innovate. Every session and product prioritizes real schematics, clean engineering habits, and curiosity-driven experimentation.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Our Journey */}
      <section className="border-b border-white/10 bg-[#0D0D11] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl space-y-3">
            <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
              Our Journey
            </p>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
              From Idea to Active STEM Ecosystem.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STEPS.map((step, i) => (
              <Reveal key={step.phase} delay={i * 0.08}>
                <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-[#131318] p-6">
                  <span className="font-mono-tech text-xs text-[#FF6B1A]">{step.phase}</span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{step.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Our Achievements */}
      <section className="bg-[#08080A] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-5 space-y-4">
              <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
                Our Achievements
              </p>
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                Growing Impact, One Build at a Time.
              </h2>
              <p className="text-sm text-zinc-400">
                Figures dynamically synced with the CurioVentors Admin Dashboard.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/workshops"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3 text-sm font-semibold text-black hover:bg-[#FF7E38]"
                >
                  Partner for a Workshop
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-white hover:bg-white/5"
                >
                  Browse Kits
                </Link>
              </div>
            </Reveal>

            <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-[#131318] p-8">
                <Cpu className="h-6 w-6 text-[#FF6B1A]" />
                <p className="mt-4 font-display text-5xl font-bold text-white">
                  <AnimatedCounter target={achievements.studentsTaught} suffix="+" />
                </p>
                <p className="mt-2 text-sm text-zinc-300">{achievements.studentsLabel}</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-[#131318] p-8">
                <Sparkles className="h-6 w-6 text-[#FF6B1A]" />
                <p className="mt-4 font-display text-5xl font-bold text-[#FF6B1A]">
                  <AnimatedCounter target={achievements.workshopsConducted} suffix="+" />
                </p>
                <p className="mt-2 text-sm text-zinc-300">{achievements.workshopsLabel}</p>
              </div>

              <div className="sm:col-span-2 rounded-3xl border border-white/10 bg-[#131318] p-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Layers className="h-6 w-6 text-[#FF6B1A] shrink-0" />
                  <div>
                    <p className="font-display text-lg font-semibold text-white">
                      {achievements.handsOnPercent}% {achievements.handsOnLabel}
                    </p>
                    <p className="text-xs text-zinc-400">
                      Every participant builds, wires, and tests working hardware.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
