export const runtime = 'edge';

import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db";
import { AboutClient } from "@/components/AboutClient";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about CurioVentors—our story, mission, vision, and commitment to hands-on robotics, electronics, and STEM innovation.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const settings = await getSiteSettings();
  return <AboutClient achievements={settings.achievements} />;
}
