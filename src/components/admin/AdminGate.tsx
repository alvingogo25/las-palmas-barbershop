"use client";

import type {
  BookingRecord,
  ServiceItem,
  SiteSettings,
  StaffMember,
} from "@/lib/types";
import { IS_STATIC_DEMO } from "@/lib/default-data";
import { useDemoSession, useDemoStore } from "@/lib/cms-client";
import { AdminLogin } from "./AdminLogin";
import { AdminDashboard } from "./AdminDashboard";

interface AdminGateProps {
  initialUser: { name: string; email: string } | null;
  initialSettings: SiteSettings;
  initialServices: ServiceItem[];
  initialStaff: StaffMember[];
  initialBookings: BookingRecord[];
}

export function AdminGate({
  initialUser,
  initialSettings,
  initialServices,
  initialStaff,
  initialBookings,
}: AdminGateProps) {
  const demoStore = useDemoStore();
  const demoSession = useDemoSession();

  const user = IS_STATIC_DEMO ? demoSession : initialUser;
  const settings = demoStore?.settings ?? initialSettings;
  const services = demoStore?.services ?? initialServices;
  const staff = demoStore?.staff ?? initialStaff;
  const bookings = demoStore?.bookings ?? initialBookings;

  if (!user) {
    return (
      <AdminLogin
        brandName={settings.brand_name}
        logoUrl={settings.logo_url}
      />
    );
  }

  return (
    <AdminDashboard
      key={IS_STATIC_DEMO ? "demo-admin" : "server-admin"}
      user={user}
      initialSettings={settings}
      initialServices={services}
      initialStaff={staff}
      initialBookings={bookings}
    />
  );
}
