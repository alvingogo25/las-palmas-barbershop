"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type {
  BookingRecord,
  ServiceItem,
  SiteSettings,
  StaffMember,
} from "@/lib/types";
import { parseTimeSlots } from "@/lib/format";
import { assetUrl, IS_STATIC_DEMO } from "@/lib/default-data";
import { logoutAdminApi } from "@/lib/cms-client";
import { BookingsManager } from "./BookingsManager";
import { ServicesManager } from "./ServicesManager";
import { StaffManager } from "./StaffManager";
import { SiteContentManager } from "./SiteContentManager";

type AdminTab = "bookings" | "services" | "staff" | "content";

interface AdminDashboardProps {
  user: { name: string; email: string };
  initialSettings: SiteSettings;
  initialServices: ServiceItem[];
  initialStaff: StaffMember[];
  initialBookings: BookingRecord[];
  onDemoLogout?: () => void;
}

const TABS: Array<{ id: AdminTab; label: string; icon: string }> = [
  { id: "bookings", label: "Bookings", icon: "calendar_month" },
  { id: "services", label: "Services", icon: "content_cut" },
  { id: "staff", label: "Staff Bios", icon: "groups" },
  { id: "content", label: "Site Content", icon: "edit_note" },
];

export function AdminDashboard({
  user,
  initialSettings,
  initialServices,
  initialStaff,
  initialBookings,
  onDemoLogout,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("bookings");
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [staff, setStaff] = useState<StaffMember[]>(initialStaff);
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);

  async function handleSignOut() {
    await logoutAdminApi();
    if (IS_STATIC_DEMO && onDemoLogout) {
      onDemoLogout();
    } else {
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Top CMS Bar */}
      <header className="sticky top-0 z-40 border-b border-[#004b5f]/15 bg-[#fbf9f7]/95 backdrop-blur-md">
        <div className="h-1 w-full barber-stripe opacity-70" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={assetUrl(settings.logo_url)}
              alt={settings.brand_name}
              className="h-9 w-auto object-contain"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-headline text-xl font-bold tracking-tight text-primary">
                  {settings.brand_name}
                </span>
                <span className="text-[10px] font-label uppercase tracking-[0.2em] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold">
                  Studio CMS
                </span>
                {IS_STATIC_DEMO && (
                  <span className="text-[10px] font-label uppercase tracking-[0.15em] px-2 py-0.5 rounded-full bg-secondary/10 text-secondary font-bold">
                    Live Demo
                  </span>
                )}
              </div>
              <p className="text-xs text-on-surface-variant">
                Signed in as {user.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-xs font-label uppercase tracking-wider font-bold text-primary transition-colors"
            >
              View Live Site
              <span className="material-symbols-outlined text-sm">
                open_in_new
              </span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-outline-variant/50 hover:bg-surface-container-high text-xs font-label uppercase tracking-wider font-bold text-on-surface-variant transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-6 flex gap-2 overflow-x-auto border-t border-outline-variant/15">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-2 px-4 py-3.5 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-on-surface-variant hover:text-primary"
                }`}
              >
                <span className="material-symbols-outlined text-lg">
                  {tab.icon}
                </span>
                {tab.label}
                {tab.id === "bookings" && (
                  <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
                    {bookings.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full px-6 py-10 flex-1">
        {activeTab === "bookings" && (
          <BookingsManager
            bookings={bookings}
            services={services}
            staff={staff}
            timeSlots={parseTimeSlots(settings.time_slots_json)}
            onChange={setBookings}
          />
        )}

        {activeTab === "services" && (
          <ServicesManager services={services} onChange={setServices} />
        )}

        {activeTab === "staff" && (
          <StaffManager staff={staff} onChange={setStaff} />
        )}

        {activeTab === "content" && (
          <SiteContentManager settings={settings} onChange={setSettings} />
        )}
      </main>
    </div>
  );
}
