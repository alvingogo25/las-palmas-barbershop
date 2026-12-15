import type { Metadata } from "next";
import { getInitialPublicData } from "@/lib/server-data";
import { BookingPageView } from "@/components/BookingPageView";

export const metadata: Metadata = {
  title: "Booking — Secure Your Session | Las Palmas Barbershop",
  description:
    "Select your preferred grooming service and schedule an appointment with our barbers in Silver Lake.",
};

export default async function BookingPage() {
  const { settings, services, staff } = await getInitialPublicData();
  return (
    <BookingPageView
      initialSettings={settings}
      initialServices={services}
      initialStaff={staff}
    />
  );
}
