"use client";

import { useMemo, useRef, useState } from "react";
import type {
  BookingRecord,
  BookingStatus,
  ServiceItem,
  StaffMember,
} from "@/lib/types";
import {
  formatBookingDate,
  formatCurrency,
  toIsoDateString,
} from "@/lib/format";

interface BookingsManagerProps {
  bookings: BookingRecord[];
  services: ServiceItem[];
  staff: StaffMember[];
  timeSlots: string[];
  onChange: (bookings: BookingRecord[]) => void;
}

const STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string }
> = {
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-primary/10 text-primary border-primary/20",
  },
  pending: {
    label: "Pending",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-200",
  },
  completed: {
    label: "Completed",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-200",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-error-container text-on-error-container border-error/20",
  },
  no_show: {
    label: "No Show",
    badgeClass: "bg-surface-container-highest text-on-surface-variant border-outline-variant",
  },
};

export function BookingsManager({
  bookings,
  services,
  staff,
  timeSlots,
  onChange,
}: BookingsManagerProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [staffFilter, setStaffFilter] = useState<string>("all");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Create modal state
  const createDialogRef = useRef<HTMLDialogElement | null>(null);
  const [newBooking, setNewBooking] = useState({
    service_id: services[0]?.id ?? 1,
    staff_id: staff[0]?.id ?? 1,
    booking_date: toIsoDateString(new Date()),
    booking_time: timeSlots[0] || "10:30 AM",
    client_name: "",
    client_email: "",
    client_phone: "",
    notes: "",
  });
  const [savingNew, setSavingNew] = useState(false);
  const [newError, setNewError] = useState("");

  // Reschedule modal state
  const editDialogRef = useRef<HTMLDialogElement | null>(null);
  const [editing, setEditing] = useState<BookingRecord | null>(null);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (staffFilter !== "all" && String(b.staff_id) !== staffFilter)
        return false;
      if (!q) return true;
      return (
        b.client_name.toLowerCase().includes(q) ||
        b.client_email.toLowerCase().includes(q) ||
        b.reference_code.toLowerCase().includes(q) ||
        (b.service_name || "").toLowerCase().includes(q) ||
        (b.staff_name || "").toLowerCase().includes(q)
      );
    });
  }, [bookings, search, statusFilter, staffFilter]);

  const metrics = useMemo(() => {
    const active = bookings.filter(
      (b) => b.status === "confirmed" || b.status === "pending"
    );
    const confirmed = bookings.filter((b) => b.status === "confirmed").length;
    const pending = bookings.filter((b) => b.status === "pending").length;
    const revenueCents = bookings
      .filter((b) => b.status !== "cancelled" && b.status !== "no_show")
      .reduce((sum, b) => sum + b.total_cents, 0);
    return {
      upcomingCount: active.length,
      confirmed,
      pending,
      revenueCents,
    };
  }, [bookings]);

  async function handleStatusChange(id: number, status: BookingStatus) {
    setError("");
    setNotice("");
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to update status.");
      return;
    }
    onChange(bookings.map((b) => (b.id === id ? data.booking : b)));
    setNotice(`Updated booking ${data.booking.reference_code} to ${STATUS_META[status].label}.`);
  }

  async function handleDelete(booking: BookingRecord) {
    if (!confirm(`Permanently delete booking ${booking.reference_code} for ${booking.client_name}?`)) {
      return;
    }
    const res = await fetch(`/api/admin/bookings/${booking.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setError("Failed to delete booking.");
      return;
    }
    onChange(bookings.filter((b) => b.id !== booking.id));
    setNotice(`Deleted booking ${booking.reference_code}.`);
  }

  async function handleCreateSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNewError("");
    setSavingNew(true);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBooking),
      });
      const data = await res.json();
      if (!res.ok) {
        setNewError(data.error || "Could not create booking.");
        return;
      }
      onChange([data.booking, ...bookings]);
      createDialogRef.current?.close();
      setNewBooking((prev) => ({
        ...prev,
        client_name: "",
        client_email: "",
        client_phone: "",
        notes: "",
      }));
      setNotice(`Created appointment ${data.booking.reference_code}.`);
    } finally {
      setSavingNew(false);
    }
  }

  async function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    setEditError("");
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/bookings/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: editing.service_id,
          staff_id: editing.staff_id,
          booking_date: editing.booking_date,
          booking_time: editing.booking_time,
          status: editing.status,
          notes: editing.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || "Could not update booking.");
        return;
      }
      onChange(bookings.map((b) => (b.id === editing.id ? data.booking : b)));
      editDialogRef.current?.close();
      setEditing(null);
      setNotice(`Saved changes to ${data.booking.reference_code}.`);
    } finally {
      setSavingEdit(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/20">
          <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant">
            Active Queue
          </p>
          <p className="font-headline text-4xl font-bold text-primary mt-2">
            {metrics.upcomingCount}
          </p>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/20">
          <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant">
            Confirmed
          </p>
          <p className="font-headline text-4xl font-bold text-primary mt-2">
            {metrics.confirmed}
          </p>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/20">
          <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant">
            Pending Review
          </p>
          <p className="font-headline text-4xl font-bold text-secondary mt-2">
            {metrics.pending}
          </p>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/20">
          <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant">
            Booked Revenue
          </p>
          <p className="font-headline text-4xl font-bold text-primary mt-2">
            {formatCurrency(metrics.revenueCents)}
          </p>
        </div>
      </div>

      {/* Filters + Add Action */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-surface-container-low p-4 rounded-xl">
        <search className="flex flex-wrap gap-3 flex-1">
          <label htmlFor="bookings-search" className="visually-hidden">
            Search bookings
          </label>
          <input
            id="bookings-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client, ref code, service…"
            className="flex-1 min-w-[200px] min-h-[44px] px-4 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/50 text-sm"
          />

          <label htmlFor="bookings-status-filter" className="visually-hidden">
            Filter by status
          </label>
          <select
            id="bookings-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/50 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="no_show">No Show</option>
          </select>

          <label htmlFor="bookings-staff-filter" className="visually-hidden">
            Filter by barber
          </label>
          <select
            id="bookings-staff-filter"
            value={staffFilter}
            onChange={(e) => setStaffFilter(e.target.value)}
            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/50 text-sm"
          >
            <option value="all">All Barbers</option>
            {staff.map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.name}
              </option>
            ))}
          </select>
        </search>

        <button
          type="button"
          onClick={() => {
            setNewError("");
            createDialogRef.current?.showModal();
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          New Booking
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="px-4 py-3 rounded-lg bg-primary/10 text-primary text-sm font-medium"
        >
          {notice}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg bg-error-container text-on-error-container text-sm font-medium"
        >
          {error}
        </div>
      )}

      {/* Bookings Table */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-xs font-label uppercase tracking-wider text-on-surface-variant">
                <th className="py-3.5 px-5">Ref</th>
                <th className="py-3.5 px-5">Client</th>
                <th className="py-3.5 px-5">Service &amp; Barber</th>
                <th className="py-3.5 px-5">Schedule</th>
                <th className="py-3.5 px-5">Total</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20 text-sm">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 px-5 text-center text-on-surface-variant"
                  >
                    No bookings match your filters.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-surface-container-low/50 transition-colors"
                  >
                    <td className="py-4 px-5 font-mono text-xs font-bold text-primary whitespace-nowrap">
                      {booking.reference_code}
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-semibold text-on-surface">
                        {booking.client_name}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        {booking.client_email} • {booking.client_phone}
                      </p>
                      {booking.notes && (
                        <p className="text-xs italic text-outline mt-1 max-w-xs truncate">
                          “{booking.notes}”
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-semibold text-primary">
                        {booking.service_name}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        with {booking.staff_name}
                      </p>
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <p className="font-medium text-on-surface">
                        {formatBookingDate(booking.booking_date)}
                      </p>
                      <p className="text-xs text-primary-container font-semibold">
                        {booking.booking_time}
                      </p>
                    </td>
                    <td className="py-4 px-5 font-semibold text-primary whitespace-nowrap">
                      {formatCurrency(booking.total_cents, true)}
                    </td>
                    <td className="py-4 px-5">
                      <select
                        aria-label={`Status for ${booking.reference_code}`}
                        value={booking.status}
                        onChange={(e) =>
                          handleStatusChange(
                            booking.id,
                            e.target.value as BookingStatus
                          )
                        }
                        className={`text-xs font-semibold px-2.5 py-1.5 rounded-full border cursor-pointer ${
                          STATUS_META[booking.status].badgeClass
                        }`}
                      >
                        <option value="confirmed">Confirmed</option>
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="no_show">No Show</option>
                      </select>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditError("");
                          setEditing({ ...booking });
                          editDialogRef.current?.showModal();
                        }}
                        className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(booking)}
                        className="text-xs font-semibold text-secondary hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Booking Dialog */}
      <dialog
        ref={createDialogRef}
        aria-labelledby="create-booking-title"
        className="m-auto w-[min(92vw,540px)] rounded-2xl bg-surface p-0 text-on-surface shadow-2xl border border-primary/15"
      >
        <form onSubmit={handleCreateSubmit} className="p-7 space-y-5">
          <div className="flex items-center justify-between">
            <h1
              id="create-booking-title"
              className="font-headline text-2xl font-bold text-primary"
            >
              Add Walk-In or Phone Booking
            </h1>
            <button
              type="button"
              onClick={() => createDialogRef.current?.close()}
              aria-label="Close modal"
              className="material-symbols-outlined text-outline hover:text-primary cursor-pointer"
            >
              close
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="nb-service" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Service
              </label>
              <select
                id="nb-service"
                value={newBooking.service_id}
                onChange={(e) =>
                  setNewBooking((p) => ({ ...p, service_id: Number(e.target.value) }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({formatCurrency(s.price_cents)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="nb-staff" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Barber
              </label>
              <select
                id="nb-staff"
                value={newBooking.staff_id}
                onChange={(e) =>
                  setNewBooking((p) => ({ ...p, staff_id: Number(e.target.value) }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              >
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="nb-date" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Date
              </label>
              <input
                id="nb-date"
                type="date"
                required
                value={newBooking.booking_date}
                onChange={(e) =>
                  setNewBooking((p) => ({ ...p, booking_date: e.target.value }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              />
            </div>
            <div>
              <label htmlFor="nb-time" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Time Slot
              </label>
              <select
                id="nb-time"
                value={newBooking.booking_time}
                onChange={(e) =>
                  setNewBooking((p) => ({ ...p, booking_time: e.target.value }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              >
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="nb-name" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Client Full Name
            </label>
            <input
              id="nb-name"
              type="text"
              required
              value={newBooking.client_name}
              onChange={(e) =>
                setNewBooking((p) => ({ ...p, client_name: e.target.value }))
              }
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="nb-email" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Email
              </label>
              <input
                id="nb-email"
                type="email"
                required
                value={newBooking.client_email}
                onChange={(e) =>
                  setNewBooking((p) => ({ ...p, client_email: e.target.value }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              />
            </div>
            <div>
              <label htmlFor="nb-phone" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Phone
              </label>
              <input
                id="nb-phone"
                type="tel"
                required
                value={newBooking.client_phone}
                onChange={(e) =>
                  setNewBooking((p) => ({ ...p, client_phone: e.target.value }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="nb-notes" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
              Notes
            </label>
            <textarea
              id="nb-notes"
              rows={2}
              value={newBooking.notes}
              onChange={(e) =>
                setNewBooking((p) => ({ ...p, notes: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
            />
          </div>

          {newError && (
            <p role="alert" className="text-sm text-error">
              {newError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => createDialogRef.current?.close()}
              className="px-4 py-2.5 rounded-lg bg-surface-container-high text-sm font-semibold text-on-surface cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingNew}
              className="px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-container cursor-pointer disabled:opacity-60"
            >
              {savingNew ? "Creating…" : "Create Booking"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Reschedule Dialog */}
      <dialog
        ref={editDialogRef}
        aria-labelledby="edit-booking-title"
        className="m-auto w-[min(92vw,500px)] rounded-2xl bg-surface p-0 text-on-surface shadow-2xl border border-primary/15"
      >
        {editing && (
          <form onSubmit={handleEditSubmit} className="p-7 space-y-5">
            <div className="flex items-center justify-between">
              <h1
                id="edit-booking-title"
                className="font-headline text-2xl font-bold text-primary"
              >
                Reschedule {editing.reference_code}
              </h1>
              <button
                type="button"
                onClick={() => editDialogRef.current?.close()}
                aria-label="Close modal"
                className="material-symbols-outlined text-outline hover:text-primary cursor-pointer"
              >
                close
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="eb-service" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                  Service
                </label>
                <select
                  id="eb-service"
                  value={editing.service_id}
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, service_id: Number(e.target.value) } : null
                    )
                  }
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="eb-staff" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                  Barber
                </label>
                <select
                  id="eb-staff"
                  value={editing.staff_id}
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, staff_id: Number(e.target.value) } : null
                    )
                  }
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
                >
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="eb-date" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                  Date
                </label>
                <input
                  id="eb-date"
                  type="date"
                  required
                  value={editing.booking_date}
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, booking_date: e.target.value } : null
                    )
                  }
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
                />
              </div>
              <div>
                <label htmlFor="eb-time" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                  Time Slot
                </label>
                <select
                  id="eb-time"
                  value={editing.booking_time}
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, booking_time: e.target.value } : null
                    )
                  }
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
                >
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="eb-notes" className="block text-xs font-label uppercase tracking-wider text-on-surface-variant mb-1">
                Notes
              </label>
              <textarea
                id="eb-notes"
                rows={3}
                value={editing.notes}
                onChange={(e) =>
                  setEditing((p) => (p ? { ...p, notes: e.target.value } : null))
                }
                className="w-full px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-sm"
              />
            </div>

            {editError && (
              <p role="alert" className="text-sm text-error">
                {editError}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => editDialogRef.current?.close()}
                className="px-4 py-2.5 rounded-lg bg-surface-container-high text-sm font-semibold text-on-surface cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-container cursor-pointer disabled:opacity-60"
              >
                {savingEdit ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
