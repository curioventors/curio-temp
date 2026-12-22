export const runtime = 'edge';

import React, { Suspense } from "react";
import type { Metadata } from "next";
import { listWorkshops } from "@/lib/db";
import { WorkshopsClient } from "@/components/WorkshopsClient";

export const metadata: Metadata = {
  title: "Workshops",
  description:
    "Hands-on robotics, drone, Arduino, electronics, and STEM workshops for schools and colleges by CurioVentors.",
};

export const dynamic = "force-dynamic";

export default async function WorkshopsPage() {
  const workshops = await listWorkshops();
  return (
    <Suspense fallback={<div className="p-12 text-zinc-400">Loading workshops...</div>}>
      <WorkshopsClient workshops={workshops} />
    </Suspense>
  );
}
