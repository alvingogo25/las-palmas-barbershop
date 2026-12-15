import Link from "next/link";
import type { SiteSettings } from "@/lib/types";

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  return (
    <footer className="w-full border-t-4 border-double border-[#004b5f]/20 bg-[#f5f3f1] mt-auto">
      <div className="flex flex-col md:flex-row justify-between items-center w-full px-8 md:px-12 py-16 gap-8 max-w-7xl mx-auto">
        <div className="flex flex-col items-center md:items-start gap-2 text-center md:text-left">
          <Link
            href="/"
            className="font-headline italic text-2xl text-[#004B5F] hover:text-primary transition-colors"
          >
            Las Palmas
          </Link>
          <p className="font-label text-xs uppercase tracking-[0.1em] text-slate-500">
            {settings.footer_copyright}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-8 md:gap-12">
          <a
            className="font-label text-xs uppercase tracking-[0.1em] text-slate-500 hover:text-[#004B5F] transition-all opacity-80 hover:opacity-100"
            href={settings.instagram_url}
            target="_blank"
            rel="noreferrer"
          >
            Instagram
          </a>
          <Link
            className="font-label text-xs uppercase tracking-[0.1em] text-slate-500 hover:text-[#004B5F] transition-all opacity-80 hover:opacity-100"
            href="/#location"
          >
            Hours
          </Link>
          <Link
            className="font-label text-xs uppercase tracking-[0.1em] text-slate-500 hover:text-[#004B5F] transition-all opacity-80 hover:opacity-100"
            href="/#location"
          >
            Location
          </Link>
          <Link
            className="font-label text-xs uppercase tracking-[0.1em] text-slate-500 hover:text-[#004B5F] transition-all opacity-80 hover:opacity-100"
            href="/admin"
          >
            Studio CMS
          </Link>
        </div>

        <div className="h-1.5 w-32 barber-stripe rounded-full opacity-80" aria-hidden="true" />
      </div>
    </footer>
  );
}
