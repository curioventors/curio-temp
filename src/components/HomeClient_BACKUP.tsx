"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Cpu,
  Wrench,
  Lightbulb,
  Layers,
  Compass,
  Sparkles,
  Camera,
  ChevronRight,
} from "lucide-react";
import type {
  AchievementsConfig,
  Category,
  HomepageContentConfig,
  Product,
  Workshop,
} from "@/types";
import {
  AnimatedCounter,
  ParallaxFrame,
  Reveal,
  TextReveal,
} from "@/components/motion/MotionPrimitives";
import { ProductCard } from "@/components/ProductCard";

interface HomeClientProps {
  homepage: HomepageContentConfig;
  achievements: AchievementsConfig;
  categories: Category[];
  featuredProducts: Product[];
  workshops: Workshop[];
}

const WHY_PILLARS = [
  {
    code: "01",
    title: "Learn by Building",
    description:
      "Every concept is anchored in physical hardware—wiring real circuits, tuning motors, and writing live firmware.",
    icon: Wrench,
  },
  {
    code: "02",
    title: "Hands-on Experience",
    description:
      "Replace passive slides with structured lab benches where students assemble, test, debug, and iterate.",
    icon: Cpu,
  },
  {
    code: "03",
    title: "Innovation First",
    description:
      "Encourage bold experimentation across autonomous robotics, drones, and connected IoT prototypes.",
    icon: Sparkles,
  },
  {
    code: "04",
    title: "Practical Knowledge",
    description:
      "Develop industry-aligned intuition for schematics, microcontrollers, power electronics, and sensors.",
    icon: Layers,
  },
  {
    code: "05",
    title: "Creative Problem Solving",
    description:
      "Train makers to break complex engineering challenges into testable modules and working prototypes.",
    icon: Lightbulb,
  },
];

export function HomeClient({
  homepage,
  achievements,
  categories,
  featuredProducts,
  workshops,
}: HomeClientProps) {
  return (
    <div className="overflow-hidden">
      {/* A. HERO SECTION */}
      <section className="relative border-b border-white/10 bg-[#08080A] bg-tech-grid pt-10 pb-20 sm:pt-16 sm:pb-28">
        <motion.div
            className="pointer-events-none absolute -top-24 right-0 h-[520px] w-[520px] rounded-full bg-[#FF6B1A]/12 blur-[140px]"
            animate={{
                scale: [1, 1.05, 1],
                opacity: [0.1, 0.12, 0.1]
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/4 h-[360px] w-[360px] rounded-full bg-white/[0.03] blur-[120px]"
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-7 relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5"
              >
                <span className="h-2 w-2 rounded-full bg-[#FF6B1A] animate-pulse" />
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-zinc-300">
                  Robotics &middot; Drones &middot; STEM Hardware
                </span>
              </motion.div>

              <TextReveal
                as="h1"
                text={homepage.heroHeadline}
                className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.04]"
              />

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.25 }}
                className="max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg"
              >
                {homepage.heroSubheadline}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.35 }}
                className="flex flex-wrap items-center gap-4 pt-2"
              >
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-7 py-3.5 text-sm font-semibold text-black shadow-lg shadow-[#FF6B1A]/20 transition hover:bg-[#FF7E38]"
                >
                  Explore Products
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/workshops"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-7 py-3.5 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/[0.08]"
                >
                  Discover Our Workshops
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.45 }}
                className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6 max-w-md"
              >
                <div>
                  <p className="font-mono-tech text-xs text-zinc-500 uppercase">Tagline</p>
                  <p className="mt-1 text-xs font-medium text-zinc-200">
                    Build. Learn. Innovate.
                  </p>
                </div>
                <div>
                  <p className="font-mono-tech text-xs text-zinc-500 uppercase">Currency</p>
                  <p className="mt-1 text-xs font-medium text-zinc-200">INR (₹) Store</p>
                </div>
                <div>
                  <p className="font-mono-tech text-xs text-zinc-500 uppercase">Programs</p>
                  <p className="mt-1 text-xs font-medium text-zinc-200">Schools &amp; Colleges</p>
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-6 relative">
              <ParallaxFrame>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#121216] shadow-2xl"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/hero-robotics.jpg"
                    alt="CurioVentors autonomous robotics rover hardware showcase"
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08080A]/85 via-transparent to-transparent" />

                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/65 px-4 py-3 backdrop-blur-md">
                    <div>
                      <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#FF6B1A]">
                        CurioVentors Hardware Lab
                      </p>
                      <p className="text-xs font-medium text-white">
                        Autonomous Robotics &middot; Embedded Systems &middot; Drones
                      </p>
                    </div>
                    <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono-tech text-[10px] text-zinc-200">
                      BUILD-READY
                    </span>
                  </div>
                </motion.div>
              </ParallaxFrame>
            </div>
          </div>
        </div>
      </section>

      {/* B. BRAND INTRODUCTION */}
      <section className="border-b border-white/10 bg-[#0D0D11] py-20 sm:py-28 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-7 space-y-5">
              <motion.p
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]"
              >
                01 / Brand Philosophy
              </motion.p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl leading-tight">
                {homepage.introHeading}
              </h2>
            </Reveal>

            <Reveal delay={0.12} className="lg:col-span-5 space-y-6">
              <p className="text-base leading-relaxed text-zinc-300 sm:text-lg">
                {homepage.introBody}
              </p>
              <motion.div 
                className="flex flex-wrap gap-2"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={{
                    visible: { transition: { staggerChildren: 0.05 } }
                }}
              >
                {["Robotics", "Electronics", "Drones", "DIY Projects", "STEM Labs"].map(
                  (tag) => (
                    <motion.span
                      key={tag}
                      variants={{
                        hidden: { opacity: 0, scale: 0.8 },
                        visible: { opacity: 1, scale: 1 }
                      }}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono-tech text-xs text-zinc-300"
                    >
                      {tag}
                    </motion.span>
                  )
                )}
              </motion.div>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#FF6B1A] hover:text-[#FF7E38]"
              >
                Read the CurioVentors Story
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* C. FEATURED PRODUCTS */}
      <section className="border-b border-white/10 bg-[#08080A] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal className="space-y-3">
              <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
                02 / Hardware Store (Sample Catalog)
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Precision Kits Built for Creators.
              </h2>
              <p className="max-w-2xl text-sm text-zinc-400">
                Sample catalog listings shown with placeholder pricing in INR (₹) and editable stock until final production SKUs are published in the Admin Dashboard.
              </p>
            </Reveal>

            <Link
              href="/products"
              className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white transition hover:border-[#FF6B1A]/60 hover:text-[#FF6B1A]"
            >
              View All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Category links */}
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="rounded-full border border-white/10 bg-[#131318] px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-[#FF6B1A]/50 hover:text-white"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* D. WORKSHOP SHOWCASE */}
      <section className="border-b border-white/10 bg-[#0D0D11] bg-blueprint-lines py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal className="space-y-3 max-w-2xl">
              <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
                03 / Schools &amp; Colleges
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {homepage.workshopHeading}
              </h2>
              <p className="text-base text-zinc-300">{homepage.workshopBody}</p>
            </Reveal>

            <Link
              href="/workshops"
              className="inline-flex items-center gap-2 self-start rounded-full bg-[#FF6B1A] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#FF7E38]"
            >
              Explore Our Workshops
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {workshops.slice(0, 4).map((w, idx) => (
              <Reveal key={w.id} delay={idx * 0.08}>
                <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#131318] transition hover:border-[#FF6B1A]/45">
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-white/10 bg-[#0A0A0D]">
                    {w.bannerUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={w.bannerUrl}
                        alt={w.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-tech-grid p-6 text-center">
                        <div className="mb-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                          <Camera className="h-6 w-6 text-[#FF6B1A]" />
                        </div>
                        <p className="font-mono-tech text-[11px] uppercase tracking-widest text-zinc-300">
                          {w.category}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500 max-w-xs">
                          Workshop photography placeholder — upload real event photos in Admin Dashboard
                        </p>
                      </div>
                    )}
                    <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/75 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-zinc-200">
                      {w.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-semibold text-white">
                      {w.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {w.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {w.skills.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    <div className="mt-auto pt-5 flex items-center justify-between border-t border-white/10 text-xs text-zinc-400">
                      <span>{w.ageGroup}</span>
                      <Link
                        href={`/workshops?interest=${encodeURIComponent(w.title)}#workshop-enquiry`}
                        className="inline-flex items-center gap-1 font-semibold text-[#FF6B1A] hover:text-[#FF7E38]"
                      >
                        Enquire
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* E. ACHIEVEMENTS */}
      <section className="border-b border-white/10 bg-[#08080A] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
                04 / Impact &amp; Milestones
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
                Measured Hands-On Reach.
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white"
            >
              Visit Workshop Gallery
              <ArrowRight className="h-4 w-4 text-[#FF6B1A]" />
            </Link>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-3">
            <Reveal delay={0.05}>
              <div className="rounded-3xl border border-white/10 bg-[#131318] p-8">
                <p className="font-display text-5xl font-bold text-white sm:text-6xl">
                  <AnimatedCounter target={achievements.studentsTaught} suffix="+" />
                </p>
                <p className="mt-3 text-base font-medium text-zinc-200">
                  {achievements.studentsLabel}
                </p>
                <p className="mt-1 font-mono-tech text-xs text-zinc-500">
                  Live figure editable in Admin Dashboard
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="rounded-3xl border border-white/10 bg-[#131318] p-8">
                <p className="font-display text-5xl font-bold text-[#FF6B1A] sm:text-6xl">
                  <AnimatedCounter target={achievements.workshopsConducted} suffix="+" />
                </p>
                <p className="mt-3 text-base font-medium text-zinc-200">
                  {achievements.workshopsLabel}
                </p>
                <p className="mt-1 font-mono-tech text-xs text-zinc-500">
                  Across robotics, drones, Arduino &amp; electronics
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="rounded-3xl border border-white/10 bg-[#131318] p-8">
                <p className="font-display text-5xl font-bold text-white sm:text-6xl">
                  <AnimatedCounter target={achievements.handsOnPercent} suffix="%" />
                </p>
                <p className="mt-3 text-base font-medium text-zinc-200">
                  {achievements.handsOnLabel}
                </p>
                <p className="mt-1 font-mono-tech text-xs text-zinc-500">
                  Build, test, debug &amp; demonstrate real prototypes
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* F. WHY CURIOVENTORS */}
      <section className="border-b border-white/10 bg-[#0D0D11] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl space-y-3">
            <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
              05 / Why CurioVentors
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Engineered for Real Understanding.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {WHY_PILLARS.map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.code} delay={i * 0.06}>
                  <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-[#131318] p-6 transition hover:border-[#FF6B1A]/45">
                    <div className="flex items-center justify-between">
                      <div className="rounded-2xl border border-[#FF6B1A]/30 bg-[#FF6B1A]/10 p-2.5 text-[#FF6B1A]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono-tech text-xs text-zinc-600">
                        {pillar.code}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-semibold text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {pillar.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* G. FINAL CTA */}
      <section className="relative bg-[#08080A] py-24 sm:py-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-64 max-w-3xl -translate-y-1/2 rounded-full bg-[#FF6B1A]/12 blur-[120px]"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 font-mono-tech text-xs uppercase tracking-widest text-zinc-300">
              <Compass className="h-3.5 w-3.5 text-[#FF6B1A]" />
              Build. Learn. Innovate.
            </div>
            <h2 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {homepage.finalCtaHeadline}
            </h2>
            <p className="mx-auto max-w-xl text-base text-zinc-300">
              Order hardware kits for your desk or invite CurioVentors to conduct a hands-on robotics and electronics workshop at your institution.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-8 py-4 text-sm font-semibold text-black transition hover:bg-[#FF7E38]"
              >
                Explore Our Store
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-8 py-4 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/[0.1]"
              >
                Contact Us
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
