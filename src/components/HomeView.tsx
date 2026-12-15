"use client";

import Link from "next/link";
import type { ServiceItem, SiteSettings, StaffMember } from "@/lib/types";
import { assetUrl } from "@/lib/default-data";
import { useDemoStore } from "@/lib/cms-client";
import { formatCurrency } from "@/lib/format";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

interface HomeViewProps {
  initialSettings: SiteSettings;
  initialServices: ServiceItem[];
  initialStaff: StaffMember[];
}

export function HomeView({
  initialSettings,
  initialServices,
  initialStaff,
}: HomeViewProps) {
  const demoStore = useDemoStore();
  const settings = demoStore?.settings ?? initialSettings;
  const services = demoStore
    ? demoStore.services.filter((s) => s.active === 1)
    : initialServices;
  const staff = demoStore
    ? demoStore.staff.filter((s) => s.active === 1)
    : initialStaff;

  const featuredServices = services.filter((s) => s.featured_on_home === 1);
  const activeServices =
    featuredServices.length > 0 ? featuredServices : services;
  const previewAvatars = staff.slice(0, 2);

  return (
    <>
      <Navbar brandName={settings.brand_name} logoUrl={settings.logo_url} />

      <main className="pt-[73px] flex-1">
        {/* Section 1: Hero */}
        <section className="relative min-h-[760px] lg:min-h-[880px] flex items-center px-6 md:px-16 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              src={assetUrl(settings.hero_image_url)}
              alt="Las Palmas Silver Lake barbershop interior with minimalist architecture and warm daylight"
              fetchPriority="high"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/75 md:via-surface/50 to-transparent" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto w-full py-20">
            <div className="max-w-3xl">
              {settings.walk_ins_enabled === 1 && settings.walk_ins_badge && (
                <div className="mb-6 inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-primary/5 rounded-full border border-primary/10 backdrop-blur-xs">
                  <span
                    className="w-2 h-2 rounded-full bg-secondary"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-label uppercase tracking-[0.2em] text-primary font-semibold">
                    {settings.walk_ins_badge}
                  </span>
                </div>
              )}

              <h1 className="font-headline text-6xl sm:text-7xl md:text-8xl font-bold tracking-tighter text-primary leading-[0.92] mb-8">
                {settings.hero_headline_prefix}
                <br />
                {settings.hero_headline_italic && (
                  <span className="italic font-normal">
                    {settings.hero_headline_italic}{" "}
                  </span>
                )}
                {settings.hero_headline_suffix}
              </h1>

              <p className="text-lg md:text-xl text-on-surface-variant max-w-lg mb-10 leading-relaxed">
                {settings.hero_subheadline}
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  href="/booking"
                  className="px-8 py-4 bg-gradient-to-br from-primary to-primary-container text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:scale-[0.99] transition-all"
                >
                  {settings.hero_primary_cta}
                </Link>
                <a
                  href="#offerings"
                  className="px-8 py-4 bg-surface-container-highest/90 backdrop-blur-xs text-on-surface font-semibold rounded-lg hover:bg-surface-container-high transition-all"
                >
                  {settings.hero_secondary_cta}
                </a>
              </div>
            </div>
          </div>

          <div className="absolute bottom-12 right-12 hidden lg:block pointer-events-none">
            <img
              src={assetUrl(settings.emblem_url)}
              alt=""
              aria-hidden="true"
              width={128}
              height={128}
              className="w-32 h-32 opacity-20 rotate-12 object-contain"
            />
          </div>
        </section>

        {/* Section 2: Ethos */}
        <section className="py-24 md:py-32 px-6 md:px-8 bg-surface-container-low">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="aspect-[4/5] rounded-xl overflow-hidden shadow-2xl relative z-10 bg-surface-container">
                <img
                  src={assetUrl(settings.ethos_image_url)}
                  alt="Artisanal barber shears and wooden comb on crisp white linen"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div
                className="absolute -bottom-6 -right-6 md:-bottom-8 md:-right-8 w-40 h-40 md:w-48 md:h-48 barber-stripe rounded-xl z-0 opacity-20"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-10 md:space-y-12">
              <div className="space-y-4">
                <span className="font-label uppercase tracking-[0.3em] text-secondary text-sm font-bold block">
                  {settings.ethos_eyebrow}
                </span>
                <h2 className="font-headline text-4xl md:text-5xl font-bold text-primary leading-tight">
                  {settings.ethos_heading}
                </h2>
              </div>

              <div className="space-y-6 md:space-y-8 text-lg text-on-surface-variant leading-relaxed">
                <p className="font-headline italic text-2xl text-primary leading-snug">
                  {settings.ethos_quote}
                </p>
                <p>{settings.ethos_body_1}</p>
                <p>{settings.ethos_body_2}</p>
              </div>

              <div className="pt-6 border-t border-outline-variant/30 flex items-center justify-between flex-wrap gap-6">
                <div className="flex items-center gap-5">
                  <div className="flex -space-x-3">
                    {previewAvatars.map((member) => (
                      <div
                        key={member.id}
                        className="w-12 h-12 rounded-full border-2 border-surface bg-surface-container-high overflow-hidden"
                      >
                        <img
                          src={assetUrl(member.image_url)}
                          alt={member.name}
                          loading="lazy"
                          className="w-full h-full object-cover grayscale"
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-sm font-label tracking-wide text-primary font-medium">
                    {settings.ethos_caption}
                  </p>
                </div>

                <Link
                  href="/staff"
                  className="group inline-flex items-center gap-2 font-label uppercase tracking-widest text-xs font-extrabold text-primary hover:text-primary-container transition-colors"
                >
                  Meet the Team
                  <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Offerings */}
        <section id="offerings" className="py-24 md:py-32 px-6 md:px-8 bg-surface">
          <div className="max-w-5xl mx-auto text-center mb-16 md:mb-24">
            <span className="font-label uppercase tracking-[0.3em] text-slate-400 text-sm mb-4 block">
              {settings.menu_eyebrow}
            </span>
            <h2 className="font-headline text-5xl md:text-6xl font-bold text-primary">
              {settings.menu_heading}
            </h2>
          </div>

          <div className="max-w-4xl mx-auto space-y-4">
            {activeServices.map((service) => (
              <Link
                key={service.id}
                href={`/booking?service=${service.id}`}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 md:p-8 hover:bg-surface-container-low transition-all duration-500 rounded-xl"
              >
                <div className="flex items-start sm:items-center gap-6 md:gap-8">
                  <span
                    className="material-symbols-outlined text-4xl text-primary/40 group-hover:text-primary transition-colors mt-1 sm:mt-0"
                    aria-hidden="true"
                  >
                    {service.icon}
                  </span>
                  <div>
                    <h3 className="font-headline text-2xl md:text-3xl font-bold text-primary group-hover:text-primary-container transition-colors">
                      {service.name}
                    </h3>
                    <p className="text-on-surface-variant font-body mt-1">
                      {service.description} {service.duration_minutes} minutes.
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4 pl-14 sm:pl-0">
                  <span className="font-headline text-3xl text-primary">
                    {formatCurrency(service.price_cents)}
                  </span>
                  <span
                    className="material-symbols-outlined text-primary/30 group-hover:text-primary group-hover:translate-x-1 transition-all"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-16 md:mt-20 flex flex-col items-center gap-10">
            <div
              className="w-full max-w-4xl h-1 barber-stripe opacity-30 rounded-full"
              aria-hidden="true"
            />
            <Link
              href="/booking"
              className="px-8 py-4 bg-gradient-to-br from-primary to-primary-container text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all"
            >
              Book a Service
            </Link>
          </div>
        </section>

        {/* Section 4: Location */}
        <section
          id="location"
          className="py-24 md:py-32 px-6 md:px-8 bg-surface-container-highest"
        >
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-12 md:gap-16 items-stretch">
            <div className="flex-1 space-y-10 flex flex-col justify-center">
              <div className="space-y-4">
                <span className="font-label uppercase tracking-[0.3em] text-secondary text-sm font-bold block">
                  {settings.location_eyebrow}
                </span>
                <h2 className="font-headline text-4xl md:text-5xl font-bold text-primary">
                  {settings.location_heading}
                </h2>
              </div>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <span
                    className="material-symbols-outlined text-primary mt-0.5"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                  <div className="font-body text-lg">
                    <p className="text-primary font-bold">
                      {settings.address_line_1}
                    </p>
                    <p className="text-on-surface-variant">
                      {settings.address_line_2}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span
                    className="material-symbols-outlined text-primary mt-0.5"
                    aria-hidden="true"
                  >
                    schedule
                  </span>
                  <div className="font-body text-lg space-y-1">
                    <div>
                      <p className="text-primary font-bold">
                        {settings.hours_primary_days}
                      </p>
                      <p className="text-on-surface-variant">
                        {settings.hours_primary_time}
                      </p>
                    </div>
                    {settings.hours_secondary_days && (
                      <div className="pt-1">
                        <p className="text-primary font-bold">
                          {settings.hours_secondary_days}
                        </p>
                        <p className="text-on-surface-variant">
                          {settings.hours_secondary_time}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-4">
                  <span
                    className="material-symbols-outlined text-primary mt-0.5"
                    aria-hidden="true"
                  >
                    call
                  </span>
                  <div className="font-body text-lg">
                    <a
                      href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                      className="text-primary font-bold hover:underline"
                    >
                      {settings.phone}
                    </a>
                    <p className="text-on-surface-variant text-base">
                      {settings.email}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <a
                  href={settings.directions_url}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-3 font-label uppercase tracking-widest text-primary text-sm font-extrabold"
                >
                  Get Directions
                  <span
                    className="material-symbols-outlined group-hover:translate-x-2 transition-transform"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>
              </div>
            </div>

            <div className="flex-1 min-h-[380px] bg-surface rounded-2xl overflow-hidden shadow-xl border border-outline-variant/20">
              <img
                src={assetUrl(settings.map_image_url)}
                alt={`Map view of ${settings.location_heading} at ${settings.address_line_1}`}
                loading="lazy"
                className="w-full h-full object-cover grayscale contrast-125"
              />
            </div>
          </div>
        </section>
      </main>

      <Footer settings={settings} />
    </>
  );
}
