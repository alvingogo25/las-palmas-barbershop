"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type {
  BookingRecord,
  ServiceItem,
  SiteSettings,
  StaffMember,
} from "@/lib/types";
import {
  formatBookingDate,
  formatCurrency,
  toIsoDateString,
} from "@/lib/format";

interface SlotAvailability {
  time: string;
  available: boolean;
  reason?: string;
}

interface BookingClientProps {
  settings: SiteSettings;
  services: ServiceItem[];
  staff: StaffMember[];
  defaultTimeSlots: string[];
  initialServiceId?: number;
  initialStaffId?: number;
}

function getInitialDate(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  // Start on tomorrow so slots are clean and upcoming
  d.setDate(d.getDate() + 1);
  return d;
}

function buildCalendarDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  // Monday = 0 ... Sunday = 6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells: Array<{
    date: Date;
    iso: string;
    dayNum: number;
    inMonth: boolean;
  }> = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    const dt = new Date(year, month - 1, prevMonthDays - i);
    cells.push({
      date: dt,
      iso: toIsoDateString(dt),
      dayNum: dt.getDate(),
      inMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dt = new Date(year, month, day);
    cells.push({
      date: dt,
      iso: toIsoDateString(dt),
      dayNum: day,
      inMonth: true,
    });
  }

  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const needed = 7 - remainder;
    for (let day = 1; day <= needed; day++) {
      const dt = new Date(year, month + 1, day);
      cells.push({
        date: dt,
        iso: toIsoDateString(dt),
        dayNum: day,
        inMonth: false,
      });
    }
  }

  return cells;
}

export function BookingClient({
  settings,
  services,
  staff,
  defaultTimeSlots,
  initialServiceId,
  initialStaffId,
}: BookingClientProps) {
  const initialDate = useMemo(() => getInitialDate(), []);
  const todayIso = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return toIsoDateString(now);
  }, []);

  const validInitialService = services.find((s) => s.id === initialServiceId)
    ? initialServiceId!
    : services[0]?.id ?? 0;

  const validInitialStaff: number | "any" = staff.find(
    (s) => s.id === initialStaffId
  )
    ? initialStaffId!
    : staff[0]?.id ?? "any";

  const [selectedServiceId, setSelectedServiceId] =
    useState<number>(validInitialService);
  const [selectedStaffId, setSelectedStaffId] = useState<number | "any">(
    validInitialStaff
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    toIsoDateString(initialDate)
  );
  const [viewYear, setViewYear] = useState<number>(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialDate.getMonth());
  const [selectedTime, setSelectedTime] = useState<string>("");

  const [slots, setSlots] = useState<SlotAvailability[]>(
    defaultTimeSlots.map((time) => ({ time, available: true }))
  );
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);

  // Guest form state
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingRecord | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

  const selectedService =
    services.find((s) => s.id === selectedServiceId) || services[0];
  const selectedStaff =
    selectedStaffId === "any"
      ? null
      : staff.find((s) => s.id === selectedStaffId) || null;

  // Fetch live availability whenever date or barber changes
  useEffect(() => {
    let cancelled = false;
    async function fetchAvailability() {
      setLoadingSlots(true);
      try {
        const res = await fetch(
          `/api/availability?date=${encodeURIComponent(
            selectedDate
          )}&staffId=${encodeURIComponent(String(selectedStaffId))}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as { slots: SlotAvailability[] };
        if (cancelled) return;
        setSlots(data.slots);
        setSelectedTime((prev) => {
          const stillValid = data.slots.find(
            (s) => s.time === prev && s.available
          );
          if (stillValid) return prev;
          const firstOpen = data.slots.find((s) => s.available);
          return firstOpen ? firstOpen.time : "";
        });
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    }
    fetchAvailability();
    return () => {
      cancelled = true;
    };
  }, [selectedDate, selectedStaffId]);

  // Open native modal dialog when booking is confirmed
  useEffect(() => {
    if (confirmedBooking && dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }, [confirmedBooking]);

  const calendarCells = useMemo(
    () => buildCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      year: "numeric",
    }).format(new Date(viewYear, viewMonth, 1));
  }, [viewYear, viewMonth]);

  function handlePrevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function validateField(field: "clientName" | "clientEmail" | "clientPhone", value: string) {
    const trimmed = value.trim();
    if (field === "clientName") {
      if (trimmed.length < 2) return "Please enter your full name.";
    }
    if (field === "clientEmail") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return "Please enter a valid email address.";
      }
    }
    if (field === "clientPhone") {
      if (trimmed.replace(/\D/g, "").length < 7) {
        return "Please enter a valid phone number.";
      }
    }
    return "";
  }

  function handleBlur(field: "clientName" | "clientEmail" | "clientPhone", value: string) {
    if (!value.trim()) return;
    const err = validateField(field, value);
    setFieldErrors((prev) => ({ ...prev, [field]: err }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError("");

    const errors: Record<string, string> = {};
    const nameErr = validateField("clientName", clientName);
    const emailErr = validateField("clientEmail", clientEmail);
    const phoneErr = validateField("clientPhone", clientPhone);

    if (nameErr) errors.clientName = nameErr;
    if (emailErr) errors.clientEmail = emailErr;
    if (phoneErr) errors.clientPhone = phoneErr;
    if (!selectedTime) {
      errors.time = "Please select an available time slot.";
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      if (errors.clientName) nameInputRef.current?.focus();
      else if (errors.clientEmail) emailInputRef.current?.focus();
      else if (errors.clientPhone) phoneInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: selectedServiceId,
          staff_id: selectedStaffId === "any" ? 0 : selectedStaffId,
          booking_date: selectedDate,
          booking_time: selectedTime,
          client_name: clientName,
          client_email: clientEmail,
          client_phone: clientPhone,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to confirm appointment.");
        return;
      }

      setConfirmedBooking(data.booking);
      // Refresh availability so newly booked slot disappears immediately
      const availRes = await fetch(
        `/api/availability?date=${encodeURIComponent(
          selectedDate
        )}&staffId=${encodeURIComponent(String(selectedStaffId))}`
      );
      if (availRes.ok) {
        const availData = (await availRes.json()) as {
          slots: SlotAvailability[];
        };
        setSlots(availData.slots);
      }
    } catch {
      setSubmitError("Network error while booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetForNewBooking() {
    dialogRef.current?.close();
    setConfirmedBooking(null);
    setNotes("");
    setSelectedTime("");
  }

  const subtotalCents = selectedService?.price_cents ?? 0;
  const bookingFeeCents = settings.booking_fee_cents;
  const totalCents = subtotalCents + bookingFeeCents;

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        aria-label="Appointment booking form"
        className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
      >
        {/* Left: Step Selection Flow */}
        <div className="lg:col-span-8 space-y-12">
          {/* Step 01: Services */}
          <fieldset className="border-0 p-0 m-0">
            <legend className="flex items-center gap-4 mb-6 w-full">
              <span className="font-headline italic text-2xl text-secondary">
                01
              </span>
              <span className="font-headline text-3xl text-primary">
                Select Service
              </span>
            </legend>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((service) => {
                const isSelected = service.id === selectedServiceId;
                return (
                  <label
                    key={service.id}
                    className={`group relative block p-6 rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? "bg-surface-container-lowest border-2 border-primary shadow-sm"
                        : "bg-surface-container-low border-2 border-transparent hover:bg-surface-container-highest"
                    }`}
                  >
                    <input
                      type="radio"
                      name="service_id"
                      value={service.id}
                      checked={isSelected}
                      onChange={() => setSelectedServiceId(service.id)}
                      className="visually-hidden"
                    />
                    {isSelected && (
                      <div
                        className="absolute top-0 left-0 w-full h-1 barber-stripe rounded-t-xl opacity-25"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex justify-between items-start gap-4 mb-3">
                      <span className="font-headline text-xl font-bold text-primary">
                        {service.name}
                      </span>
                      <span
                        className={`material-symbols-outlined ${
                          isSelected
                            ? "text-secondary material-symbols-filled"
                            : "text-outline-variant group-hover:text-primary"
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected ? "check_circle" : "add_circle"}
                      </span>
                    </div>
                    <p className="text-sm text-on-surface-variant mb-4 leading-relaxed">
                      {service.description}
                    </p>
                    <div className="flex justify-between items-center pt-4 border-t border-outline-variant/20">
                      <span
                        className={`font-headline italic text-lg ${
                          isSelected
                            ? "text-primary-container"
                            : "text-on-surface-variant"
                        }`}
                      >
                        {service.duration_minutes} mins
                      </span>
                      <span className="font-bold text-primary">
                        {formatCurrency(service.price_cents)}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Step 02: Select Barber */}
          <fieldset className="border-0 p-0 m-0">
            <legend className="flex items-center gap-4 mb-6 w-full">
              <span className="font-headline italic text-2xl text-secondary">
                02
              </span>
              <span className="font-headline text-3xl text-primary">
                Choose Your Barber
              </span>
            </legend>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              <label
                className={`flex items-center gap-3 p-3.5 rounded-xl cursor-pointer transition-all ${
                  selectedStaffId === "any"
                    ? "bg-surface-container-lowest border-2 border-primary shadow-sm"
                    : "bg-surface-container-low border-2 border-transparent hover:bg-surface-container-highest"
                }`}
              >
                <input
                  type="radio"
                  name="staff_id"
                  value="any"
                  checked={selectedStaffId === "any"}
                  onChange={() => setSelectedStaffId("any")}
                  className="visually-hidden"
                />
                <div className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">
                    groups
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="font-headline font-bold text-primary truncate">
                    Any Available
                  </p>
                  <p className="text-xs text-on-surface-variant truncate">
                    First open chair
                  </p>
                </div>
              </label>

              {staff.map((member) => {
                const isSelected = selectedStaffId === member.id;
                return (
                  <label
                    key={member.id}
                    className={`flex items-center gap-3 p-3.5 rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? "bg-surface-container-lowest border-2 border-primary shadow-sm"
                        : "bg-surface-container-low border-2 border-transparent hover:bg-surface-container-highest"
                    }`}
                  >
                    <input
                      type="radio"
                      name="staff_id"
                      value={member.id}
                      checked={isSelected}
                      onChange={() => setSelectedStaffId(member.id)}
                      className="visually-hidden"
                    />
                    <img
                      src={member.image_url}
                      alt={member.name}
                      className="w-11 h-11 rounded-full object-cover grayscale shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-headline font-bold text-primary truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-on-surface-variant truncate">
                        {member.role}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Step 03: Date & Time */}
          <section aria-labelledby="step-datetime-heading">
            <div className="flex items-center gap-4 mb-6">
              <span className="font-headline italic text-2xl text-secondary">
                03
              </span>
              <h2
                id="step-datetime-heading"
                className="font-headline text-3xl text-primary"
              >
                Select Date &amp; Time
              </h2>
            </div>

            <div className="bg-surface-container-low p-6 md:p-8 rounded-xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12">
                {/* Interactive Calendar */}
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-headline text-lg font-bold text-primary">
                      {monthLabel}
                    </h3>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        aria-label="Previous month"
                        className="material-symbols-outlined p-1.5 hover:bg-surface-container-high rounded-full text-primary transition-colors"
                      >
                        chevron_left
                      </button>
                      <button
                        type="button"
                        onClick={handleNextMonth}
                        aria-label="Next month"
                        className="material-symbols-outlined p-1.5 hover:bg-surface-container-high rounded-full text-primary transition-colors"
                      >
                        chevron_right
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-3">
                    <span>Mo</span>
                    <span>Tu</span>
                    <span>We</span>
                    <span>Th</span>
                    <span>Fr</span>
                    <span>Sa</span>
                    <span>Su</span>
                  </div>

                  <div className="grid grid-cols-7 gap-1.5 text-center">
                    {calendarCells.map((cell) => {
                      const isPast = cell.iso < todayIso;
                      const isSelected = cell.iso === selectedDate;
                      return (
                        <button
                          key={cell.iso}
                          type="button"
                          disabled={isPast}
                          onClick={() => {
                            setSelectedDate(cell.iso);
                            if (!cell.inMonth) {
                              setViewYear(cell.date.getFullYear());
                              setViewMonth(cell.date.getMonth());
                            }
                          }}
                          aria-pressed={isSelected}
                          className={`h-10 rounded-lg text-sm transition-colors ${
                            isSelected
                              ? "bg-primary text-white font-bold shadow-sm"
                              : isPast
                              ? "text-outline-variant/60 cursor-not-allowed"
                              : cell.inMonth
                              ? "text-on-surface hover:bg-primary-container hover:text-white cursor-pointer font-medium"
                              : "text-outline-variant hover:bg-surface-container-high cursor-pointer"
                          }`}
                        >
                          {cell.dayNum}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Available Time Slots */}
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-headline text-lg font-bold text-primary">
                      Available Slots
                    </h3>
                    {loadingSlots && (
                      <span className="text-xs text-outline font-label">
                        Checking…
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {slots.map((slot) => {
                      const isSelected =
                        slot.available && selectedTime === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedTime(slot.time);
                            setFieldErrors((prev) => ({ ...prev, time: "" }));
                          }}
                          className={`py-3 px-4 rounded-lg text-sm transition-all min-h-[48px] ${
                            isSelected
                              ? "bg-primary text-white font-bold shadow-md"
                              : slot.available
                              ? "bg-surface-container-lowest border border-outline-variant/30 font-semibold text-on-surface hover:border-primary cursor-pointer"
                              : "bg-surface-container text-outline-variant line-through cursor-not-allowed border border-transparent"
                          }`}
                        >
                          {slot.time}
                        </button>
                      );
                    })}
                  </div>

                  {slots.every((s) => !s.available) && !loadingSlots && (
                    <p
                      role="status"
                      className="mt-4 text-sm text-secondary bg-secondary-fixed/40 px-4 py-3 rounded-lg"
                    >
                      {slots[0]?.reason ||
                        "No openings on this date. Please select another day or barber."}
                    </p>
                  )}

                  {fieldErrors.time && (
                    <p role="alert" className="mt-3 text-sm text-error font-medium">
                      {fieldErrors.time}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Step 04: Guest Details */}
          <section aria-labelledby="step-guest-heading">
            <div className="flex items-center gap-4 mb-6">
              <span className="font-headline italic text-2xl text-secondary">
                04
              </span>
              <h2
                id="step-guest-heading"
                className="font-headline text-3xl text-primary"
              >
                Your Details
              </h2>
            </div>

            <div className="bg-surface-container-low p-6 md:p-8 rounded-xl space-y-5">
              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-xs font-label uppercase tracking-widest text-on-surface-variant font-semibold mb-2"
                >
                  Full Name <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id="booking-name"
                  name="client_name"
                  type="text"
                  required
                  autoComplete="name"
                  enterKeyHint="next"
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    if (fieldErrors.clientName) {
                      setFieldErrors((prev) => ({ ...prev, clientName: "" }));
                    }
                  }}
                  onBlur={() => handleBlur("clientName", clientName)}
                  aria-invalid={fieldErrors.clientName ? "true" : undefined}
                  aria-describedby={
                    fieldErrors.clientName ? "booking-name-error" : undefined
                  }
                  placeholder="Jordan Rivera"
                  className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-on-surface text-base"
                />
                {fieldErrors.clientName && (
                  <p
                    id="booking-name-error"
                    className="mt-1.5 text-sm text-error"
                  >
                    {fieldErrors.clientName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="booking-email"
                    className="block text-xs font-label uppercase tracking-widest text-on-surface-variant font-semibold mb-2"
                  >
                    Email Address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={emailInputRef}
                    id="booking-email"
                    name="client_email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="next"
                    value={clientEmail}
                    onChange={(e) => {
                      setClientEmail(e.target.value);
                      if (fieldErrors.clientEmail) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          clientEmail: "",
                        }));
                      }
                    }}
                    onBlur={() => handleBlur("clientEmail", clientEmail)}
                    aria-invalid={fieldErrors.clientEmail ? "true" : undefined}
                    aria-describedby={
                      fieldErrors.clientEmail
                        ? "booking-email-error"
                        : undefined
                    }
                    placeholder="jordan@example.com"
                    className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-on-surface text-base"
                  />
                  {fieldErrors.clientEmail && (
                    <p
                      id="booking-email-error"
                      className="mt-1.5 text-sm text-error"
                    >
                      {fieldErrors.clientEmail}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-xs font-label uppercase tracking-widest text-on-surface-variant font-semibold mb-2"
                  >
                    Phone Number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={phoneInputRef}
                    id="booking-phone"
                    name="client_phone"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    enterKeyHint="next"
                    value={clientPhone}
                    onChange={(e) => {
                      setClientPhone(e.target.value);
                      if (fieldErrors.clientPhone) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          clientPhone: "",
                        }));
                      }
                    }}
                    onBlur={() => handleBlur("clientPhone", clientPhone)}
                    aria-invalid={fieldErrors.clientPhone ? "true" : undefined}
                    aria-describedby={
                      fieldErrors.clientPhone
                        ? "booking-phone-error"
                        : undefined
                    }
                    placeholder="(323) 555-0192"
                    className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-on-surface text-base"
                  />
                  {fieldErrors.clientPhone && (
                    <p
                      id="booking-phone-error"
                      className="mt-1.5 text-sm text-error"
                    >
                      {fieldErrors.clientPhone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-label uppercase tracking-widest text-on-surface-variant font-semibold mb-2"
                >
                  Styling Notes (Optional)
                </label>
                <textarea
                  id="booking-notes"
                  name="notes"
                  rows={3}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Hair texture preferences, fade guard, beard length, or occasion details..."
                  className="w-full px-4 py-3 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-on-surface text-base"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Sticky Booking Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28">
          <div className="bg-surface-container-high p-8 rounded-xl shadow-sm border border-outline-variant/10">
            <h2 className="font-headline text-2xl text-primary mb-8 pb-4 border-b border-primary/10">
              Booking Summary
            </h2>

            <div className="space-y-6">
              <div className="flex gap-4">
                <span
                  className="material-symbols-outlined text-primary-container"
                  aria-hidden="true"
                >
                  {selectedService?.icon || "content_cut"}
                </span>
                <div>
                  <p className="text-xs uppercase tracking-widest text-on-surface-variant mb-1">
                    Service
                  </p>
                  <p className="font-bold text-primary">
                    {selectedService?.name || "Select a service"}
                  </p>
                  {selectedService && (
                    <p className="text-sm text-on-surface-variant">
                      {selectedService.duration_minutes} minutes •{" "}
                      {formatCurrency(selectedService.price_cents)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-4">
                <span
                  className="material-symbols-outlined text-primary-container"
                  aria-hidden="true"
                >
                  calendar_today
                </span>
                <div>
                  <p className="text-xs uppercase tracking-widest text-on-surface-variant mb-1">
                    Date &amp; Time
                  </p>
                  <p className="font-bold text-primary">
                    {formatBookingDate(selectedDate)}
                  </p>
                  <p className="text-sm text-on-surface-variant">
                    {selectedTime || "Select a time slot"}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <span
                  className="material-symbols-outlined text-primary-container"
                  aria-hidden="true"
                >
                  person
                </span>
                <div>
                  <p className="text-xs uppercase tracking-widest text-on-surface-variant mb-1">
                    Barber
                  </p>
                  <p className="font-bold text-primary">
                    {selectedStaff ? selectedStaff.name : "First Available"}
                  </p>
                  {selectedStaff && (
                    <p className="text-sm text-on-surface-variant">
                      {selectedStaff.role}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-10 space-y-3.5">
              <div className="flex justify-between items-center text-sm">
                <span>Subtotal</span>
                <span className="font-bold">
                  {formatCurrency(subtotalCents, true)}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span>Booking Fee</span>
                <span className="font-bold">
                  {formatCurrency(bookingFeeCents, true)}
                </span>
              </div>
              <div className="pt-4 border-t border-primary/20 flex justify-between items-center">
                <span className="font-headline text-xl">Total</span>
                <span className="font-headline text-2xl font-bold text-primary">
                  {formatCurrency(totalCents, true)}
                </span>
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="mt-6 p-3.5 rounded-lg bg-error-container text-on-error-container text-sm font-medium"
              >
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-8 py-4 px-6 bg-gradient-to-br from-primary to-primary-container text-white rounded-lg font-bold tracking-wide hover:shadow-lg transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-wait cursor-pointer"
            >
              {submitting ? "Confirming Session…" : "Confirm Appointment"}
            </button>

            <p className="mt-6 text-[11px] text-center text-on-surface-variant uppercase tracking-wide">
              {settings.cancellation_policy}
            </p>
          </div>
        </aside>
      </form>

      {/* Native <dialog> Confirmation Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="booking-confirmed-title"
        onClose={() => {
          if (dialogRef.current) dialogRef.current.returnValue = "";
        }}
        className="m-auto w-[min(92vw,520px)] rounded-2xl bg-surface p-0 text-on-surface shadow-2xl border border-primary/15"
      >
        {confirmedBooking && (
          <div className="overflow-hidden rounded-2xl">
            <div className="h-1.5 w-full barber-stripe" aria-hidden="true" />
            <div className="p-8 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-label text-xs uppercase tracking-[0.2em] text-secondary font-bold">
                    Session Confirmed
                  </span>
                  <h1
                    id="booking-confirmed-title"
                    className="font-headline text-3xl font-bold text-primary mt-1"
                  >
                    We&apos;ll See You Soon, {confirmedBooking.client_name.split(" ")[0]}
                  </h1>
                </div>
                <span className="font-mono text-xs font-bold px-3 py-1.5 rounded-full bg-primary/10 text-primary">
                  {confirmedBooking.reference_code}
                </span>
              </div>

              <div className="bg-surface-container-low rounded-xl p-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Service</span>
                  <span className="font-bold text-primary">
                    {confirmedBooking.service_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Barber</span>
                  <span className="font-bold text-primary">
                    {confirmedBooking.staff_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Date</span>
                  <span className="font-bold text-primary">
                    {formatBookingDate(confirmedBooking.booking_date)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Time</span>
                  <span className="font-bold text-primary">
                    {confirmedBooking.booking_time}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-outline-variant/30">
                  <span className="font-headline text-base text-primary">
                    Estimated Total
                  </span>
                  <span className="font-headline text-lg font-bold text-primary">
                    {formatCurrency(confirmedBooking.total_cents, true)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-on-surface-variant leading-relaxed">
                A confirmation record has been logged for{" "}
                <strong>{confirmedBooking.client_email}</strong> at{" "}
                {settings.address_line_1}, {settings.address_line_2}.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  autoFocus
                  onClick={handleResetForNewBooking}
                  className="flex-1 py-3 px-5 rounded-lg bg-primary text-white font-semibold text-sm hover:bg-primary-container transition-colors cursor-pointer"
                >
                  Book Another Session
                </button>
                <Link
                  href="/"
                  onClick={() => dialogRef.current?.close()}
                  className="py-3 px-5 rounded-lg bg-surface-container-high text-primary font-semibold text-sm hover:bg-surface-container-highest transition-colors text-center"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
