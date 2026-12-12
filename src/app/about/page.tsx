import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db";
import { AboutClient } from "@/components/AboutClient";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about CurioVentors—our story, mission, vision, and commitment to hands-on robotics, electronics, and STEM innovation.",
};

export const dynamic = "force-dynamic";

export default function AboutPage() {
  const settings = getSiteSettings();
  return <AboutClient achievements={settings.achievements} />;
}
