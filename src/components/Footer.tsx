import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import type { ContactConfig } from "@/types";

export function Footer({ contact }: { contact: ContactConfig }) {
  return (
    <footer className="border-t border-white/10 bg-[#070709] text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo size="md" />
            <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
              CurioVentors empowers students, makers, and institutions with hands-on
              robotics kits, electronics hardware, and real-world engineering workshops.
            </p>
            <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#FF6B1A]">
              Build. Learn. Innovate.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-white">
              Store
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/products" className="hover:text-white transition">
                  All Hardware Kits
                </Link>
              </li>
              <li>
                <Link href="/products?category=robotics-kits" className="hover:text-white transition">
                  Robotics Kits
                </Link>
              </li>
              <li>
                <Link href="/products?category=drone-kits" className="hover:text-white transition">
                  Drone Kits
                </Link>
              </li>
              <li>
                <Link href="/products?category=arduino-esp32" className="hover:text-white transition">
                  Arduino &amp; ESP32
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-white transition">
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-white">
              CurioVentors
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/workshops" className="hover:text-white transition">
                  Workshops
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white transition">
                  Workshop Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-white">
              Connect
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="text-zinc-300">{contact.emailPlaceholder}</li>
              <li className="text-zinc-300">{contact.phonePlaceholder}</li>
              <li>{contact.locationNote}</li>
            </ul>
            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-[#FF6B1A]/60 hover:text-[#FF6B1A]"
              >
                WhatsApp
              </a>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-[#FF6B1A]/60 hover:text-[#FF6B1A]"
              >
                Instagram ({contact.instagramHandle})
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} CurioVentors. All rights reserved.</p>
          <p className="font-mono-tech">
            Currency: INR (₹) &middot; Precision STEM &amp; Robotics Hardware
          </p>
        </div>
      </div>
    </footer>
  );
}
