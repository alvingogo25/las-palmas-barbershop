import Link from "next/link";
import type { Metadata } from "next";
import { getSiteSettings, listStaff } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import type { StaffMember } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Staff — The Architects of Style | Las Palmas Barbershop",
  description:
    "Meet the artisans behind the chair at Las Palmas Barbershop in Silver Lake.",
};

function getGridClasses(member: StaffMember, standardIndex: number): {
  colClass: string;
  aspectClass: string;
  roleColor: string;
  nameSize: string;
} {
  if (member.layout_variant === "hero") {
    return {
      colClass: "md:col-span-7",
      aspectClass: "aspect-[4/5]",
      roleColor: "text-secondary",
      nameSize: "text-3xl",
    };
  }
  if (member.layout_variant === "lead") {
    return {
      colClass: "md:col-span-5 md:mt-24",
      aspectClass: "aspect-[3/4]",
      roleColor: "text-primary-container",
      nameSize: "text-2xl",
    };
  }
  return {
    colClass:
      standardIndex % 3 === 1 ? "md:col-span-4 md:mt-12" : "md:col-span-4",
    aspectClass: "aspect-square",
    roleColor: "text-primary-container",
    nameSize: "text-2xl",
  };
}

export default function StaffPage() {
  const settings = getSiteSettings();
  const staff = listStaff({ activeOnly: true });

  let standardCounter = 0;

  return (
    <>
      <Navbar brandName={settings.brand_name} logoUrl={settings.logo_url} />

      <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto w-full flex-1">
        {/* Header Section */}
        <header className="mb-20 text-center md:text-left">
          <div
            className="barber-stripe-linear w-24 mb-6 mx-auto md:mx-0 rounded-full"
            aria-hidden="true"
          />
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tighter text-primary mb-6">
            {settings.staff_heading}
          </h1>
          <p className="font-body text-lg text-on-surface-variant max-w-2xl leading-relaxed mx-auto md:mx-0">
            {settings.staff_subheadline}
          </p>
        </header>

        {/* Asymmetric Editorial Staff Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          {staff.map((member, index) => {
            const currentStandardIdx =
              member.layout_variant === "standard" ? standardCounter++ : -1;
            const layout = getGridClasses(member, currentStandardIdx);
            const specialties = member.specialties
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);

            return (
              <article
                key={member.id}
                className={`${layout.colClass} group flex flex-col`}
              >
                <div
                  className={`relative overflow-hidden rounded-lg mb-6 bg-surface-container-low ${layout.aspectClass}`}
                >
                  <img
                    src={member.image_url}
                    alt={`${member.name} — ${member.role} at Las Palmas`}
                    fetchPriority={index === 0 ? "high" : undefined}
                    loading={index > 1 ? "lazy" : undefined}
                    className="w-full h-full object-cover grayscale transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>

                <div className="flex flex-col gap-2.5">
                  <span
                    className={`font-label text-xs uppercase tracking-[0.2em] font-bold ${layout.roleColor}`}
                  >
                    {member.role}
                  </span>
                  <h2
                    className={`font-headline ${layout.nameSize} font-bold text-primary`}
                  >
                    {member.name}
                  </h2>
                  <p
                    className={`font-body text-on-surface-variant leading-relaxed ${
                      member.layout_variant === "hero" ? "max-w-md" : ""
                    }`}
                  >
                    {member.bio}
                  </p>

                  {specialties.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {specialties.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] font-label uppercase tracking-wider px-2.5 py-1 rounded bg-surface-container-low text-on-surface-variant"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-3 flex items-center justify-between gap-4 border-t border-outline-variant/20 mt-2">
                    <span className="text-xs text-outline font-label tracking-wide">
                      {member.available_days.split(",").join(" · ")}
                    </span>
                    <Link
                      href={`/booking?barber=${member.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-label uppercase tracking-widest font-bold text-primary hover:text-secondary transition-colors"
                    >
                      Book with {member.name}
                      <span
                        className="material-symbols-outlined text-sm"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Subtle Accent Quote */}
        <section className="mt-28 md:mt-32 py-20 md:py-24 bg-surface-container-low rounded-lg text-center px-6">
          <blockquote className="font-headline italic text-3xl md:text-4xl text-primary max-w-3xl mx-auto leading-tight">
            {settings.staff_quote}
          </blockquote>
          <div className="mt-8 flex justify-center opacity-45">
            <img
              src={settings.monogram_url}
              alt="Las Palmas Monogram"
              loading="lazy"
              className="h-12 w-auto object-contain"
            />
          </div>
        </section>
      </main>

      <Footer settings={settings} />
    </>
  );
}
