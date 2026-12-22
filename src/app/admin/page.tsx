export const runtime = 'edge';

import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentAdminSession } from "@/lib/auth";
import {
  getSiteSettings,
  listCategories,
  listEnquiries,
  listGalleryItems,
  listOrders,
  listProducts,
  listWorkshops,
} from "@/lib/db";
import { getRazorpayStatus } from "@/lib/razorpay";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getCurrentAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [
    initialProducts,
    initialCategories,
    initialOrders,
    initialWorkshops,
    initialGallery,
    initialEnquiries,
    initialSettings,
  ] = await Promise.all([
    listProducts(),
    listCategories(),
    listOrders(),
    listWorkshops(),
    listGalleryItems(),
    listEnquiries(),
    getSiteSettings(),
  ]);

  return (
    <AdminDashboardClient
      adminEmail={session.email}
      initialProducts={initialProducts}
      initialCategories={initialCategories}
      initialOrders={initialOrders}
      initialWorkshops={initialWorkshops}
      initialGallery={initialGallery}
      initialEnquiries={initialEnquiries}
      initialSettings={initialSettings}
      razorpayStatus={getRazorpayStatus()}
    />
  );
}
