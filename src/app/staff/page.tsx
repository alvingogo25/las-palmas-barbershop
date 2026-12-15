import type { Metadata } from "next";
import { getInitialPublicData } from "@/lib/server-data";
import { StaffView } from "@/components/StaffView";

export const metadata: Metadata = {
  title: "Staff — The Architects of Style | Las Palmas Barbershop",
  description:
    "Meet the artisans behind the chair at Las Palmas Barbershop in Silver Lake.",
};

export default async function StaffPage() {
  const { settings, staff } = await getInitialPublicData();
  return <StaffView initialSettings={settings} initialStaff={staff} />;
}
