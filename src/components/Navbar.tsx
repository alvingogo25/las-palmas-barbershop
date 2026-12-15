"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { assetUrl } from "@/lib/default-data";

interface NavbarProps {
  brandName: string;
  logoUrl: string;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/staff", label: "Staff" },
  { href: "/booking", label: "Booking" },
];

export function Navbar({ brandName, logoUrl }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 w-full z-50 border-b border-[#004b5f]/10 bg-[#fbf9f7]/85 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="flex justify-between items-center w-full px-6 md:px-8 py-4 max-w-7xl mx-auto"
      >
        <Link
          href="/"
          className="flex items-center gap-3.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <img
            src={assetUrl(logoUrl)}
            alt={`${brandName} Logo`}
            width={40}
            height={40}
            className="h-10 w-auto object-contain"
          />
          <span className="font-headline text-2xl font-bold tracking-tighter text-[#004B5F] group-hover:text-primary transition-colors">
            {brandName}
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-10">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "text-[#004B5F] border-b-2 border-[#004B5F] pb-1 text-sm font-semibold tracking-wide transition-colors duration-300"
                    : "text-slate-500 text-sm tracking-wide hover:text-[#004B5F] pb-1 border-b-2 border-transparent transition-colors duration-300"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            title="Studio CMS & Bookings"
            aria-label="Studio CMS & Bookings"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-[#004B5F] hover:bg-primary/5 transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">
              account_circle
            </span>
          </Link>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-[#004B5F] hover:bg-primary/5 transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">
              {mobileOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden border-t border-[#004b5f]/10 bg-[#fbf9f7] px-6 py-4 space-y-2"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block py-2.5 px-3 rounded-lg text-sm font-medium ${
                  isActive
                    ? "bg-primary text-white font-semibold"
                    : "text-on-surface-variant hover:bg-surface-container-low"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#004B5F] hover:bg-surface-container-low"
          >
            Studio CMS
          </Link>
        </div>
      )}
    </header>
  );
}
