"use client";

import { useRef, useState } from "react";
import type { ServiceItem } from "@/lib/types";
import { formatCurrency } from "@/lib/format";

interface ServicesManagerProps {
  services: ServiceItem[];
  onChange: (services: ServiceItem[]) => void;
}

const ICON_OPTIONS = [
  { id: "content_cut", label: "Shears" },
  { id: "face", label: "Beard / Face" },
  { id: "spa", label: "Full Ritual" },
  { id: "water_drop", label: "Hot Towel" },
  { id: "auto_awesome", label: "Styling" },
  { id: "self_improvement", label: "Scalp Care" },
];

const EMPTY_FORM = {
  id: 0,
  name: "",
  description: "",
  duration_minutes: 45,
  price_dollars: "65",
  icon: "content_cut",
  featured_on_home: true,
  active: true,
  sort_order: 10,
};

export function ServicesManager({ services, onChange }: ServicesManagerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  function openCreate() {
    setError("");
    setForm({
      ...EMPTY_FORM,
      sort_order: services.length + 1,
    });
    dialogRef.current?.showModal();
  }

  function openEdit(service: ServiceItem) {
    setError("");
    setForm({
      id: service.id,
      name: service.name,
      description: service.description,
      duration_minutes: service.duration_minutes,
      price_dollars: (service.price_cents / 100).toFixed(
        service.price_cents % 100 === 0 ? 0 : 2
      ),
      icon: service.icon,
      featured_on_home: service.featured_on_home === 1,
      active: service.active === 1,
      sort_order: service.sort_order,
    });
    dialogRef.current?.showModal();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const priceCents = Math.round(Number(form.price_dollars) * 100);
    if (Number.isNaN(priceCents) || priceCents < 0) {
      setError("Enter a valid price.");
      setSaving(false);
      return;
    }

    const payload = {
      name: form.name,
      description: form.description,
      duration_minutes: Number(form.duration_minutes),
      price_cents: priceCents,
      icon: form.icon,
      featured_on_home: form.featured_on_home ? 1 : 0,
      active: form.active ? 1 : 0,
      sort_order: Number(form.sort_order),
    };

    try {
      const url = form.id
        ? `/api/admin/services/${form.id}`
        : "/api/admin/services";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save service.");
        return;
      }

      if (form.id) {
        onChange(
          services
            .map((s) => (s.id === form.id ? data.service : s))
            .sort((a, b) => a.sort_order - b.sort_order)
        );
        setNotice(`Updated "${data.service.name}".`);
      } else {
        onChange(
          [...services, data.service].sort(
            (a, b) => a.sort_order - b.sort_order
          )
        );
        setNotice(`Added "${data.service.name}" to the menu.`);
      }
      dialogRef.current?.close();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(service: ServiceItem) {
    if (!confirm(`Delete service "${service.name}"?`)) return;
    setError("");
    setNotice("");
    const res = await fetch(`/api/admin/services/${service.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to delete service.");
      return;
    }
    onChange(services.filter((s) => s.id !== service.id));
    setNotice(`Deleted "${service.name}".`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-3xl font-bold text-primary">
            Service Architecture
          </h2>
          <p className="text-sm text-on-surface-variant">
            Manage services displayed on the Home page menu and Booking flow.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Add Service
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((service) => (
          <div
            key={service.id}
            className={`bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/20 flex flex-col justify-between gap-4 ${
              service.active === 0 ? "opacity-60" : ""
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-3xl text-primary-container">
                    {service.icon}
                  </span>
                  <div>
                    <h3 className="font-headline text-2xl font-bold text-primary">
                      {service.name}
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      {service.duration_minutes} mins • Order #{service.sort_order}
                    </p>
                  </div>
                </div>
                <span className="font-headline text-2xl font-bold text-primary">
                  {formatCurrency(service.price_cents)}
                </span>
              </div>
              <p className="text-sm text-on-surface-variant mt-3 leading-relaxed">
                {service.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-outline-variant/20">
              <div className="flex items-center gap-2">
                {service.featured_on_home === 1 && (
                  <span className="text-[11px] font-label uppercase tracking-wider px-2.5 py-1 rounded-full bg-primary/10 text-primary font-semibold">
                    Home Menu
                  </span>
                )}
                <span
                  className={`text-[11px] font-label uppercase tracking-wider px-2.5 py-1 rounded-full font-semibold ${
                    service.active === 1
                      ? "bg-emerald-100 text-emerald-900"
                      : "bg-surface-container-high text-on-surface-variant"
                  }`}
                >
                  {service.active === 1 ? "Active" : "Hidden"}
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => openEdit(service)}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(service)}
                  className="text-xs font-semibold text-secondary hover:underline cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Service Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="service-modal-title"
        className="m-auto w-[min(92vw,520px)] rounded-2xl bg-surface p-0 text-on-surface shadow-2xl border border-primary/15"
      >
        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          <div className="flex items-center justify-between">
            <h1
              id="service-modal-title"
              className="font-headline text-2xl font-bold text-primary"
            >
              {form.id ? "Edit Service" : "Add New Service"}
            </h1>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close modal"
              className="material-symbols-outlined text-outline hover:text-primary cursor-pointer"
            >
              close
            </button>
          </div>

          <div>
            <label htmlFor="svc-name" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Service Name
            </label>
            <input
              id="svc-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
            />
          </div>

          <div>
            <label htmlFor="svc-desc" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Description
            </label>
            <textarea
              id="svc-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="svc-price" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Price (USD)
              </label>
              <input
                id="svc-price"
                type="text"
                inputMode="decimal"
                required
                value={form.price_dollars}
                onChange={(e) =>
                  setForm((p) => ({ ...p, price_dollars: e.target.value }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              />
            </div>
            <div>
              <label htmlFor="svc-duration" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Duration (min)
              </label>
              <input
                id="svc-duration"
                type="number"
                min={5}
                max={300}
                required
                value={form.duration_minutes}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    duration_minutes: Number(e.target.value),
                  }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              />
            </div>
            <div>
              <label htmlFor="svc-order" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Sort Order
              </label>
              <input
                id="svc-order"
                type="number"
                min={0}
                value={form.sort_order}
                onChange={(e) =>
                  setForm((p) => ({ ...p, sort_order: Number(e.target.value) }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-2">
              Icon
            </span>
            <div className="grid grid-cols-3 gap-2">
              {ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, icon: opt.id }))}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                    form.icon === opt.id
                      ? "bg-primary text-white border-primary"
                      : "bg-surface-container-lowest border-outline-variant/50 text-on-surface"
                  }`}
                >
                  <span className="material-symbols-outlined text-base">
                    {opt.id}
                  </span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured_on_home}
                onChange={(e) =>
                  setForm((p) => ({ ...p, featured_on_home: e.target.checked }))
                }
                className="w-4 h-4 accent-[#003342]"
              />
              Show on Home Page Menu
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) =>
                  setForm((p) => ({ ...p, active: e.target.checked }))
                }
                className="w-4 h-4 accent-[#003342]"
              />
              Active for Booking
            </label>
          </div>

          {error && (
            <p role="alert" className="text-sm text-error">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="px-4 py-2.5 rounded-lg bg-surface-container-high text-sm font-semibold text-on-surface cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-container cursor-pointer disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save Service"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
