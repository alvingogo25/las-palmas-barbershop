"use client";

import type { ServiceItem, SiteSettings, StaffMember } from "@/lib/types";
import { assetUrl } from "@/lib/default-data";
import { useClientQueryString, useDemoStore } from "@/lib/cms-client";
import { parseTimeSlots } from "@/lib/format";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { BookingClient } from "./BookingClient";

interface BookingPageViewProps {
  initialSettings: SiteSettings;
  initialServices: ServiceItem[];
  initialStaff: StaffMember[];
}

export function BookingPageView({
  initialSettings,
  initialServices,
  initialStaff,
}: BookingPageViewProps) {
  const demoStore = useDemoStore();
  const queryString = useClientQueryString();

  const settings = demoStore?.settings ?? initialSettings;
  const services = demoStore
    ? demoStore.services.filter((s) => s.active === 1)
    : initialServices;
  const staff = demoStore
    ? demoStore.staff.filter((s) => s.active === 1)
    : initialStaff;

  const params = new URLSearchParams(queryString);
  const svcParam = Number(params.get("service"));
  const barberParam = Number(params.get("barber"));
  const queryServiceId = svcParam > 0 ? svcParam : undefined;
  const queryStaffId = barberParam > 0 ? barberParam : undefined;

  const defaultTimeSlots = parseTimeSlots(settings.time_slots_json);

  return (
    <>
      <Navbar brandName={settings.brand_name} logoUrl={settings.logo_url} />

      <main className="pt-28 pb-20 px-6 max-w-7xl mx-auto w-full flex-1">
        <div className="mb-12">
          <h1 className="font-headline text-5xl md:text-6xl text-primary font-bold tracking-tight mb-4">
            {settings.booking_heading}
          </h1>
          <p className="text-on-surface-variant max-w-xl text-lg">
            {settings.booking_subheadline}
          </p>
        </div>

        <BookingClient
          key={`${queryServiceId ?? "default"}-${queryStaffId ?? "default"}`}
          settings={settings}
          services={services}
          staff={staff}
          defaultTimeSlots={defaultTimeSlots}
          initialServiceId={queryServiceId}
          initialStaffId={queryStaffId}
        />

        <section className="mt-24 pt-20 border-t-4 border-double border-primary/20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="font-headline text-4xl text-primary italic">
                {settings.villa_heading}
              </h2>
              <div className="space-y-1.5">
                <p className="font-bold text-primary">Las Palmas Silver Lake</p>
                <p className="text-on-surface-variant">
                  {settings.address_line_1}, {settings.address_line_2}
                </p>
              </div>
              <div className="flex flex-wrap gap-8 py-4">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
                    Hours
                  </p>
                  <p className="text-sm font-bold text-on-surface">
                    {settings.hours_primary_days}: {settings.hours_primary_time}
                  </p>
                  {settings.hours_secondary_days && (
                    <p className="text-sm font-bold text-on-surface">
                      {settings.hours_secondary_days}:{" "}
                      {settings.hours_secondary_time}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
                    Contact
                  </p>
                  <p className="text-sm font-bold text-on-surface">
                    {settings.phone}
                  </p>
                  <p className="text-sm font-bold text-on-surface">
                    {settings.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative h-[300px] bg-surface-container rounded-xl overflow-hidden shadow-inner">
              <img
                src={assetUrl(settings.villa_image_url)}
                alt="Architectural view of Las Palmas Villa in Silver Lake"
                loading="lazy"
                className="w-full h-full object-cover grayscale contrast-125 brightness-90"
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-primary p-3 rounded-full shadow-2xl">
                  <span
                    className="material-symbols-outlined material-symbols-filled text-white text-3xl block"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer settings={settings} />
    </>
  );
}
