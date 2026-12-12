import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db";
import { ContactClient } from "@/components/ContactClient";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact CurioVentors for robotics hardware kits, school/college workshops, and STEM collaborations.",
};

export const dynamic = "force-dynamic";

export default function ContactPage() {
  const settings = getSiteSettings();
  return <ContactClient contact={settings.contact} />;
}
