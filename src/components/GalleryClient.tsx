"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { GalleryItem } from "@/types";
import { PageShell, Reveal } from "@/components/motion/MotionPrimitives";

export function GalleryClient({ items }: { items: GalleryItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.eventCategory));
    return ["all", ...Array.from(set)];
  }, [items]);

  const [photoIndex, setPhotoIndex] = useState(0);

  // Photos that share a title and category form one album.
  const albums = useMemo(() => {
    const map = new Map<string, GalleryItem[]>();
    for (const item of items) {
      if (selectedCategory !== "all" && item.eventCategory !== selectedCategory) continue;
      const key = `${item.eventCategory}|${item.title.trim().toLowerCase()}`;
      map.set(key, [...(map.get(key) || []), item]);
    }
    return Array.from(map.values());
  }, [items, selectedCategory]);
  const filtered = useMemo(() => albums.map((album) => album[0]), [albums]);
  const photos = lightboxIndex !== null ? albums[lightboxIndex] || [] : [];

  const openAlbum = (index: number) => {
    setPhotoIndex(0);
    setLightboxIndex(index);
  };

  // Arrows walk through the album first, then move to the next album.
  const step = (direction: 1 | -1) => {
    if (lightboxIndex === null) return;
    const next = photoIndex + direction;
    if (next >= 0 && next < photos.length) return setPhotoIndex(next);
    const album = (lightboxIndex + direction + albums.length) % albums.length;
    setLightboxIndex(album);
    setPhotoIndex(direction === 1 ? 0 : albums[album].length - 1);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const activeItem = photos[photoIndex] || null;

  return (
    <PageShell className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="space-y-3 max-w-2xl">
          <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
            Workshop Photography Archive
          </p>
          <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
            Workshop Gallery
          </h1>
          <p className="text-sm text-zinc-400 sm:text-base">
            Real moments from CurioVentors robotics, drone, Arduino, and electronics workshops. Slots without real photos remain clearly marked placeholders until actual photographs are uploaded in the Admin Dashboard.
          </p>
        </div>
      </Reveal>

      {/* Event Category Filter */}
      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setSelectedCategory(cat);
              setLightboxIndex(null);
            }}
            className={`rounded-full px-4 py-2 text-xs font-medium transition ${
              selectedCategory === cat
                ? "bg-[#FF6B1A] text-black font-semibold"
                : "border border-white/10 bg-[#131318] text-zinc-300 hover:border-white/25 hover:text-white"
            }`}
          >
            {cat === "all" ? "All Events" : cat}
          </button>
        ))}
      </div>

      {/* Masonry-style responsive columns */}
      <div className="mt-10 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
        {filtered.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
            className="break-inside-avoid"
          >
            <button
              type="button"
              onClick={() => openAlbum(idx)}
              className="group relative block w-full overflow-hidden rounded-3xl border border-white/10 bg-[#131318] text-left transition hover:border-[#FF6B1A]/50"
            >
              {item.imageUrl ? (
                <div className="relative overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    className="w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-white opacity-0 transition group-hover:opacity-100">
                    <Maximize2 className="h-4 w-4" />
                  </div>
                  {albums[idx].length > 1 && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-3 py-1 text-xs text-white">
                      {albums[idx].length} photos
                    </span>
                  )}
                </div>
              ) : (
                <div
                  className={`flex flex-col items-center justify-center bg-tech-grid p-8 text-center ${
                    idx % 2 === 0 ? "min-h-[280px]" : "min-h-[210px]"
                  }`}
                >
                  <div className="mb-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition group-hover:border-[#FF6B1A]/40">
                    <Camera className="h-6 w-6 text-[#FF6B1A]" />
                  </div>
                  <p className="font-mono-tech text-[11px] uppercase tracking-widest text-zinc-300">
                    Placeholder Photograph Slot
                  </p>
                  <p className="mt-1.5 text-xs text-zinc-500 max-w-[230px]">
                    Upload genuine event photography via Admin &rarr; Gallery
                  </p>
                </div>
              )}

              <div className="border-t border-white/10 p-5">
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#FF6B1A]">
                  {item.eventCategory}
                </span>
                <h2 className="mt-1 font-display text-base font-semibold text-white">
                  {item.title}
                </h2>
                {item.caption && (
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {item.caption}
                  </p>
                )}
              </div>
            </button>
          </motion.div>
        ))}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="absolute right-5 top-5 rounded-full border border-white/15 bg-white/10 p-2.5 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-white/10 p-3 text-white hover:bg-white/20"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <motion.div
              key={activeItem.id}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="max-w-4xl w-full overflow-hidden rounded-3xl border border-white/15 bg-[#121216]"
            >
              {activeItem.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  className="max-h-[70vh] w-full object-contain bg-black"
                />
              ) : (
                <div className="flex h-[50vh] flex-col items-center justify-center bg-tech-grid p-10 text-center">
                  <Camera className="mb-3 h-10 w-10 text-[#FF6B1A]" />
                  <p className="font-mono-tech text-xs uppercase tracking-widest text-zinc-300">
                    Awaiting Real Workshop Photograph
                  </p>
                  <p className="mt-2 max-w-md text-sm text-zinc-400">
                    CurioVentors does not fabricate workshop event photos. Upload actual photographs in the Admin Dashboard.
                  </p>
                </div>
              )}

              <div className="border-t border-white/10 p-6">
                <p className="font-mono-tech text-xs uppercase tracking-widest text-[#FF6B1A]">
                  {activeItem.eventCategory}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-white">
                  {activeItem.title}
                </h3>
                {photos.length > 1 && (
                  <p className="mt-1 text-xs text-zinc-500">
                    Photo {photoIndex + 1} of {photos.length}
                  </p>
                )}
                {activeItem.caption && (
                  <p className="mt-1 text-sm text-zinc-400">{activeItem.caption}</p>
                )}
              </div>
            </motion.div>

            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-white/10 p-3 text-white hover:bg-white/20"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
