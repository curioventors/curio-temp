import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { MotionRoot } from "@/components/motion/MotionPrimitives";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSiteSettings } from "@/lib/public-data";

export const metadata: Metadata = {
  title: {
    default: "CurioVentors — Build. Learn. Innovate.",
    template: "%s | CurioVentors",
  },
  description:
    "CurioVentors builds hands-on robotics kits, drone platforms, ESP32/Arduino bundles, electronics components, and practical STEM workshops.",
  openGraph: {
    title: "CurioVentors — Build. Learn. Innovate.",
    description:
      "Turn curiosity into creation with CurioVentors robotics kits, electronics hardware, and hands-on STEM workshops.",
    type: "website",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#08080A] text-[#F5F5F7] antialiased">
        <MotionRoot>
          <CartProvider>
            <Navbar />
            <div className="flex-1">{children}</div>
            <Footer contact={settings.contact} />
          </CartProvider>
        </MotionRoot>
      </body>
    </html>
  );
}
