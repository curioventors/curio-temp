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

  return (
    <AdminDashboardClient
      adminEmail={session.email}
      initialProducts={listProducts()}
      initialCategories={listCategories()}
      initialOrders={listOrders()}
      initialWorkshops={listWorkshops()}
      initialGallery={listGalleryItems()}
      initialEnquiries={listEnquiries()}
      initialSettings={getSiteSettings()}
      razorpayStatus={getRazorpayStatus()}
    />
  );
}
