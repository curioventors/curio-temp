export const runtime = 'edge';

import type { Metadata } from "next";
import { listGalleryItems } from "@/lib/db";
import { GalleryClient } from "@/components/GalleryClient";

export const metadata: Metadata = {
  title: "Workshop Gallery",
  description:
    "Photography showcase from CurioVentors robotics, drone, Arduino, and electronics workshops.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const items = await listGalleryItems();
  return <GalleryClient items={items} />;
}
