"use client";

import { useState } from "react";
import type { SiteSettings } from "@/lib/types";
import { parseTimeSlots } from "@/lib/format";
import { ImageUploadField } from "./ImageUploadField";

interface SiteContentManagerProps {
  settings: SiteSettings;
  onChange: (settings: SiteSettings) => void;
}

export function SiteContentManager({
  settings,
  onChange,
}: SiteContentManagerProps) {
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [bookingFeeDollars, setBookingFeeDollars] = useState(
    (settings.booking_fee_cents / 100).toFixed(2)
  );
  const [timeSlotsText, setTimeSlotsText] = useState(
    parseTimeSlots(settings.time_slots_json).join(", ")
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  function updateField<K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K]
  ) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    setError("");

    const feeCents = Math.round(Number(bookingFeeDollars) * 100);
    if (Number.isNaN(feeCents) || feeCents < 0) {
      setError("Enter a valid booking fee amount.");
      setSaving(false);
      return;
    }

    const parsedSlots = timeSlotsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parsedSlots.length === 0) {
      setError("Provide at least one booking time slot.");
      setSaving(false);
      return;
    }

    const payload = {
      ...draft,
      booking_fee_cents: feeCents,
      time_slots_json: JSON.stringify(parsedSlots),
    };

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save site content.");
        return;
      }
      setDraft(data.settings);
      onChange(data.settings);
      setNotice("Site content saved and published to the live website.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-3xl font-bold text-primary">
            Website Content &amp; Settings
          </h2>
          <p className="text-sm text-on-surface-variant">
            Edit headlines, ethos story, hours, location, imagery, and booking configuration.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-br from-primary to-primary-container text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-lg">save</span>
          {saving ? "Publishing…" : "Publish Changes"}
        </button>
      </div>

      {notice && (
        <div role="status" className="px-4 py-3 rounded-lg bg-primary/10 text-primary text-sm font-medium">
          {notice}
        </div>
      )}
      {error && (
        <div role="alert" className="px-4 py-3 rounded-lg bg-error-container text-on-error-container text-sm font-medium">
          {error}
        </div>
      )}

      {/* Home Hero */}
      <section className="bg-surface-container-lowest p-6 md:p-8 rounded-xl border border-outline-variant/20 space-y-5">
        <h3 className="font-headline text-2xl font-bold text-primary border-b border-outline-variant/20 pb-3">
          Home Hero &amp; Walk-In Banner
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-primary cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={draft.walk_ins_enabled === 1}
              onChange={(e) =>
                updateField("walk_ins_enabled", e.target.checked ? 1 : 0)
              }
              className="w-4 h-4 accent-[#003342]"
            />
            Show Walk-In Availability Badge
          </label>

          <div>
            <label htmlFor="cms-walkin" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Badge Label
            </label>
            <input
              id="cms-walkin"
              type="text"
              value={draft.walk_ins_badge}
              onChange={(e) => updateField("walk_ins_badge", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cms-h1" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Headline Line 1
            </label>
            <input
              id="cms-h1"
              type="text"
              value={draft.hero_headline_prefix}
              onChange={(e) =>
                updateField("hero_headline_prefix", e.target.value)
              }
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-h2" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Italic Word
            </label>
            <input
              id="cms-h2"
              type="text"
              value={draft.hero_headline_italic}
              onChange={(e) =>
                updateField("hero_headline_italic", e.target.value)
              }
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-h3" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Headline Suffix
            </label>
            <input
              id="cms-h3"
              type="text"
              value={draft.hero_headline_suffix}
              onChange={(e) =>
                updateField("hero_headline_suffix", e.target.value)
              }
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cms-sub" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
            Hero Subheadline
          </label>
          <textarea
            id="cms-sub"
            rows={2}
            value={draft.hero_subheadline}
            onChange={(e) => updateField("hero_subheadline", e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cms-cta1" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Primary Button Label
            </label>
            <input
              id="cms-cta1"
              type="text"
              value={draft.hero_primary_cta}
              onChange={(e) => updateField("hero_primary_cta", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-cta2" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Secondary Button Label
            </label>
            <input
              id="cms-cta2"
              type="text"
              value={draft.hero_secondary_cta}
              onChange={(e) =>
                updateField("hero_secondary_cta", e.target.value)
              }
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
        </div>

        <ImageUploadField
          id="cms-hero-img"
          label="Hero Background Photograph"
          value={draft.hero_image_url}
          onChange={(url) => updateField("hero_image_url", url)}
        />
      </section>

      {/* Ethos & Editorial Copy */}
      <section className="bg-surface-container-lowest p-6 md:p-8 rounded-xl border border-outline-variant/20 space-y-5">
        <h3 className="font-headline text-2xl font-bold text-primary border-b border-outline-variant/20 pb-3">
          Ethos &amp; Staff Editorial Copy
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cms-ethos-head" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Ethos Heading
            </label>
            <input
              id="cms-ethos-head"
              type="text"
              value={draft.ethos_heading}
              onChange={(e) => updateField("ethos_heading", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-menu-head" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Offerings Section Heading
            </label>
            <input
              id="cms-menu-head"
              type="text"
              value={draft.menu_heading}
              onChange={(e) => updateField("menu_heading", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cms-ethos-quote" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
            Ethos Pull Quote
          </label>
          <input
            id="cms-ethos-quote"
            type="text"
            value={draft.ethos_quote}
            onChange={(e) => updateField("ethos_quote", e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cms-ethos-b1" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Ethos Paragraph 1
            </label>
            <textarea
              id="cms-ethos-b1"
              rows={3}
              value={draft.ethos_body_1}
              onChange={(e) => updateField("ethos_body_1", e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-ethos-b2" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Ethos Paragraph 2
            </label>
            <textarea
              id="cms-ethos-b2"
              rows={3}
              value={draft.ethos_body_2}
              onChange={(e) => updateField("ethos_body_2", e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
        </div>

        <ImageUploadField
          id="cms-ethos-img"
          label="Ethos Feature Photograph"
          value={draft.ethos_image_url}
          onChange={(url) => updateField("ethos_image_url", url)}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-outline-variant/20">
          <div>
            <label htmlFor="cms-staff-h" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Staff Page Heading
            </label>
            <input
              id="cms-staff-h"
              type="text"
              value={draft.staff_heading}
              onChange={(e) => updateField("staff_heading", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-staff-q" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Staff Page Accent Quote
            </label>
            <input
              id="cms-staff-q"
              type="text"
              value={draft.staff_quote}
              onChange={(e) => updateField("staff_quote", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Booking Configuration */}
      <section className="bg-surface-container-lowest p-6 md:p-8 rounded-xl border border-outline-variant/20 space-y-5">
        <h3 className="font-headline text-2xl font-bold text-primary border-b border-outline-variant/20 pb-3">
          Booking Rules &amp; Time Slots
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cms-book-h" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Booking Page Heading
            </label>
            <input
              id="cms-book-h"
              type="text"
              value={draft.booking_heading}
              onChange={(e) => updateField("booking_heading", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-fee" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Booking Fee (USD)
            </label>
            <input
              id="cms-fee"
              type="text"
              inputMode="decimal"
              value={bookingFeeDollars}
              onChange={(e) => setBookingFeeDollars(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-cancel" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Cancellation Policy Note
            </label>
            <input
              id="cms-cancel"
              type="text"
              value={draft.cancellation_policy}
              onChange={(e) =>
                updateField("cancellation_policy", e.target.value)
              }
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cms-slots" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
            Daily Appointment Time Slots (comma-separated)
          </label>
          <input
            id="cms-slots"
            type="text"
            value={timeSlotsText}
            onChange={(e) => setTimeSlotsText(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
          />
        </div>
      </section>

      {/* Location, Hours & Contact */}
      <section className="bg-surface-container-lowest p-6 md:p-8 rounded-xl border border-outline-variant/20 space-y-5">
        <h3 className="font-headline text-2xl font-bold text-primary border-b border-outline-variant/20 pb-3">
          Studio Location, Hours &amp; Contact
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cms-loc-h" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Home Location Heading
            </label>
            <input
              id="cms-loc-h"
              type="text"
              value={draft.location_heading}
              onChange={(e) => updateField("location_heading", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-villa-h" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Booking Location Heading
            </label>
            <input
              id="cms-villa-h"
              type="text"
              value={draft.villa_heading}
              onChange={(e) => updateField("villa_heading", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-addr1" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Street Address
            </label>
            <input
              id="cms-addr1"
              type="text"
              value={draft.address_line_1}
              onChange={(e) => updateField("address_line_1", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-addr2" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              City, State &amp; ZIP
            </label>
            <input
              id="cms-addr2"
              type="text"
              value={draft.address_line_2}
              onChange={(e) => updateField("address_line_2", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-hrs1-d" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Primary Hours Days
            </label>
            <input
              id="cms-hrs1-d"
              type="text"
              value={draft.hours_primary_days}
              onChange={(e) =>
                updateField("hours_primary_days", e.target.value)
              }
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-hrs1-t" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Primary Hours Time
            </label>
            <input
              id="cms-hrs1-t"
              type="text"
              value={draft.hours_primary_time}
              onChange={(e) =>
                updateField("hours_primary_time", e.target.value)
              }
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-phone" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Phone
            </label>
            <input
              id="cms-phone"
              type="tel"
              value={draft.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cms-email" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Email
            </label>
            <input
              id="cms-email"
              type="email"
              value={draft.email}
              onChange={(e) => updateField("email", e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImageUploadField
            id="cms-map-img"
            label="Home Map Image"
            value={draft.map_image_url}
            onChange={(url) => updateField("map_image_url", url)}
          />
          <ImageUploadField
            id="cms-villa-img"
            label="Booking Villa Image"
            value={draft.villa_image_url}
            onChange={(url) => updateField("villa_image_url", url)}
          />
        </div>
      </section>
    </form>
  );
}
