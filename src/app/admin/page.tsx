import type { Metadata } from "next";
import { getInitialAdminData } from "@/lib/server-data";
import { AdminGate } from "@/components/admin/AdminGate";

export const metadata: Metadata = {
  title: "Studio CMS | Las Palmas Barbershop",
  description:
    "Manage Las Palmas website content, services, staff bios, and bookings.",
};

export default async function AdminPage() {
  const data = await getInitialAdminData();
  return (
    <AdminGate
      initialUser={data.user}
      initialSettings={data.settings}
      initialServices={data.services}
      initialStaff={data.staff}
      initialBookings={data.bookings}
    />
  );
}
