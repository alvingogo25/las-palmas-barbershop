"use client";

import { useRef, useState } from "react";
import type { StaffLayoutVariant, StaffMember } from "@/lib/types";
import { ImageUploadField } from "./ImageUploadField";

interface StaffManagerProps {
  staff: StaffMember[];
  onChange: (staff: StaffMember[]) => void;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const EMPTY_FORM = {
  id: 0,
  name: "",
  role: "Resident Barber",
  bio: "",
  specialties: "",
  image_url: "/images/staff-julian.png",
  layout_variant: "standard" as StaffLayoutVariant,
  days: ["Tue", "Wed", "Thu", "Fri", "Sat"] as string[],
  active: true,
  sort_order: 10,
};

export function StaffManager({ staff, onChange }: StaffManagerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  function openCreate() {
    setError("");
    setForm({
      ...EMPTY_FORM,
      sort_order: staff.length + 1,
    });
    dialogRef.current?.showModal();
  }

  function openEdit(member: StaffMember) {
    setError("");
    setForm({
      id: member.id,
      name: member.name,
      role: member.role,
      bio: member.bio,
      specialties: member.specialties,
      image_url: member.image_url,
      layout_variant: member.layout_variant,
      days: member.available_days
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean),
      active: member.active === 1,
      sort_order: member.sort_order,
    });
    dialogRef.current?.showModal();
  }

  function toggleDay(day: string) {
    setForm((prev) => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter((d) => d !== day)
        : [...prev.days, day],
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    if (form.days.length === 0) {
      setError("Select at least one working day.");
      setSaving(false);
      return;
    }

    const payload = {
      name: form.name,
      role: form.role,
      bio: form.bio,
      specialties: form.specialties,
      image_url: form.image_url,
      layout_variant: form.layout_variant,
      available_days: WEEKDAYS.filter((d) => form.days.includes(d)).join(","),
      active: form.active ? 1 : 0,
      sort_order: Number(form.sort_order),
    };

    try {
      const url = form.id ? `/api/admin/staff/${form.id}` : "/api/admin/staff";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save staff member.");
        return;
      }

      if (form.id) {
        onChange(
          staff
            .map((s) => (s.id === form.id ? data.staff : s))
            .sort((a, b) => a.sort_order - b.sort_order)
        );
        setNotice(`Updated ${data.staff.name}'s profile.`);
      } else {
        onChange(
          [...staff, data.staff].sort((a, b) => a.sort_order - b.sort_order)
        );
        setNotice(`Added ${data.staff.name} to the team.`);
      }
      dialogRef.current?.close();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(member: StaffMember) {
    if (!confirm(`Delete ${member.name}'s profile?`)) return;
    setError("");
    setNotice("");
    const res = await fetch(`/api/admin/staff/${member.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to delete staff member.");
      return;
    }
    onChange(staff.filter((s) => s.id !== member.id));
    setNotice(`Removed ${member.name}.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-3xl font-bold text-primary">
            Staff &amp; Barber Bios
          </h2>
          <p className="text-sm text-on-surface-variant">
            Manage barber portraits, editorial bios, layout emphasis, and working days.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg">person_add</span>
          Add Barber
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {staff.map((member) => (
          <div
            key={member.id}
            className={`bg-surface-container-lowest rounded-xl border border-outline-variant/20 overflow-hidden flex flex-col justify-between ${
              member.active === 0 ? "opacity-60" : ""
            }`}
          >
            <div>
              <div className="aspect-[4/3] bg-surface-container-low overflow-hidden relative">
                <img
                  src={member.image_url}
                  alt={member.name}
                  className="w-full h-full object-cover grayscale"
                />
                <span className="absolute top-3 left-3 text-[10px] font-label uppercase tracking-widest px-2.5 py-1 rounded-full bg-surface/90 text-primary font-bold">
                  {member.layout_variant}
                </span>
              </div>
              <div className="p-5 space-y-2">
                <span className="text-[11px] font-label uppercase tracking-[0.2em] text-secondary font-bold">
                  {member.role}
                </span>
                <h3 className="font-headline text-2xl font-bold text-primary">
                  {member.name}
                </h3>
                <p className="text-sm text-on-surface-variant line-clamp-3 leading-relaxed">
                  {member.bio}
                </p>
                <p className="text-xs text-outline pt-1">
                  Days: {member.available_days.split(",").join(" · ")}
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-outline-variant/20 flex items-center justify-between">
              <span
                className={`text-[11px] font-label uppercase tracking-wider px-2.5 py-1 rounded-full font-semibold ${
                  member.active === 1
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-surface-container-high text-on-surface-variant"
                }`}
              >
                {member.active === 1 ? "Active" : "Hidden"}
              </span>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => openEdit(member)}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(member)}
                  className="text-xs font-semibold text-secondary hover:underline cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Staff Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="staff-modal-title"
        className="m-auto w-[min(92vw,560px)] rounded-2xl bg-surface p-0 text-on-surface shadow-2xl border border-primary/15"
      >
        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          <div className="flex items-center justify-between">
            <h1
              id="staff-modal-title"
              className="font-headline text-2xl font-bold text-primary"
            >
              {form.id ? `Edit ${form.name}` : "Add Team Member"}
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="st-name" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Name
              </label>
              <input
                id="st-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-role" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Title / Role
              </label>
              <input
                id="st-role"
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="st-bio" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Editorial Bio
            </label>
            <textarea
              id="st-bio"
              rows={3}
              required
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
            />
          </div>

          <div>
            <label htmlFor="st-spec" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Specialties (comma-separated)
            </label>
            <input
              id="st-spec"
              type="text"
              value={form.specialties}
              onChange={(e) =>
                setForm((p) => ({ ...p, specialties: e.target.value }))
              }
              placeholder="Scissor Work, Skin Fades, Straight-Razor Shave"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
            />
          </div>

          <ImageUploadField
            id="st-image"
            label="Portrait Photo"
            value={form.image_url}
            onChange={(url) => setForm((p) => ({ ...p, image_url: url }))}
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="st-variant" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Editorial Grid Card Size
              </label>
              <select
                id="st-variant"
                value={form.layout_variant}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    layout_variant: e.target.value as StaffLayoutVariant,
                  }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              >
                <option value="hero">Hero Feature (7 cols, 4:5)</option>
                <option value="lead">Senior Lead (5 cols, 3:4)</option>
                <option value="standard">Resident Grid (4 cols, 1:1)</option>
              </select>
            </div>
            <div>
              <label htmlFor="st-order" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Sort Order
              </label>
              <input
                id="st-order"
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
              Available Days
            </span>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((day) => {
                const selected = form.days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                      selected
                        ? "bg-primary text-white border-primary"
                        : "bg-surface-container-lowest text-on-surface border-outline-variant/50"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) =>
                setForm((p) => ({ ...p, active: e.target.checked }))
              }
              className="w-4 h-4 accent-[#003342]"
            />
            Show on Staff Page &amp; Booking Flow
          </label>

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
              {saving ? "Saving…" : "Save Barber"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
