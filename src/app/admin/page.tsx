import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import {
  getSiteSettings,
  listBookings,
  listServices,
  listStaff,
} from "@/lib/db";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio CMS | Las Palmas Barbershop",
  description:
    "Manage Las Palmas website content, services, staff bios, and bookings.",
};

export default async function AdminPage() {
  const settings = getSiteSettings();
  const session = await getAdminSession();

  if (!session) {
    return (
      <AdminLogin
        brandName={settings.brand_name}
        logoUrl={settings.logo_url}
      />
    );
  }

  const services = listServices();
  const staff = listStaff();
  const bookings = listBookings();

  return (
    <AdminDashboard
      user={{ name: session.name, email: session.email }}
      initialSettings={settings}
      initialServices={services}
      initialStaff={staff}
      initialBookings={bookings}
    />
  );
}
