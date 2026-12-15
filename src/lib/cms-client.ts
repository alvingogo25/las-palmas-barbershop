"use client";

import { useSyncExternalStore } from "react";
import type {
  BookingRecord,
  BookingStatus,
  ServiceItem,
  SiteSettings,
  StaffLayoutVariant,
  StaffMember,
} from "./types";
import {
  createDefaultBookings,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_STAFF,
  IS_STATIC_DEMO,
} from "./default-data";
import { getWeekdayKey, parseTimeSlots } from "./format";

const STORE_KEY = "las_palmas_cms_demo_v1";
const SESSION_KEY = "las_palmas_cms_demo_session_v1";
const STORE_EVENT = "las-palmas-demo-store-change";

let cachedRawStore: string | null = null;
let cachedParsedStore: DemoStoreState | null = null;
let cachedRawSession: string | null = null;
let cachedParsedSession: { name: string; email: string } | null = null;

function notifyDemoStoreChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_EVENT));
  }
}

function subscribeDemoStore(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(STORE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(STORE_EVENT, handler);
  };
}

function getDemoStoreSnapshot(): DemoStoreState | null {
  if (!IS_STATIC_DEMO || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) {
      if (!cachedParsedStore) {
        cachedParsedStore = loadDemoStore();
        cachedRawStore = window.localStorage.getItem(STORE_KEY);
      }
      return cachedParsedStore;
    }
    if (raw === cachedRawStore && cachedParsedStore) {
      return cachedParsedStore;
    }
    cachedRawStore = raw;
    cachedParsedStore = JSON.parse(raw) as DemoStoreState;
    return cachedParsedStore;
  } catch {
    return null;
  }
}

function getDemoSessionSnapshot(): { name: string; email: string } | null {
  if (!IS_STATIC_DEMO || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) {
      cachedRawSession = null;
      cachedParsedSession = null;
      return null;
    }
    if (raw === cachedRawSession && cachedParsedSession) {
      return cachedParsedSession;
    }
    cachedRawSession = raw;
    cachedParsedSession = JSON.parse(raw) as { name: string; email: string };
    return cachedParsedSession;
  } catch {
    return null;
  }
}

export function useDemoStore(): DemoStoreState | null {
  return useSyncExternalStore(
    subscribeDemoStore,
    getDemoStoreSnapshot,
    () => null
  );
}

export function useDemoSession(): { name: string; email: string } | null {
  return useSyncExternalStore(
    subscribeDemoStore,
    getDemoSessionSnapshot,
    () => null
  );
}

const subscribeNoop = () => () => {};

export function useClientQueryString(): string {
  return useSyncExternalStore(
    subscribeNoop,
    () => (typeof window !== "undefined" ? window.location.search : ""),
    () => ""
  );
}

export interface DemoStoreState {
  settings: SiteSettings;
  services: ServiceItem[];
  staff: StaffMember[];
  bookings: BookingRecord[];
}

export interface SlotAvailability {
  time: string;
  available: boolean;
  reason?: string;
}

export function loadDemoStore(): DemoStoreState {
  if (typeof window === "undefined") {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      services: DEFAULT_SERVICES,
      staff: DEFAULT_STAFF,
      bookings: createDefaultBookings(),
    };
  }
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoStoreState;
      if (parsed.settings && Array.isArray(parsed.services) && Array.isArray(parsed.staff)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  const initial: DemoStoreState = {
    settings: DEFAULT_SITE_SETTINGS,
    services: DEFAULT_SERVICES,
    staff: DEFAULT_STAFF,
    bookings: createDefaultBookings(),
  };
  saveDemoStore(initial);
  return initial;
}

function saveDemoStore(state: DemoStoreState): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(STORE_KEY, serialized);
    cachedRawStore = serialized;
    cachedParsedStore = state;
    notifyDemoStoreChange();
  } catch {
    // storage quota ignored
  }
}

export function getDemoAdminSession(): { name: string; email: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as { name: string; email: string }) : null;
  } catch {
    return null;
  }
}

// ---------- Auth ----------

export async function loginAdminApi(email: string, password: string): Promise<{
  ok: boolean;
  user?: { name: string; email: string };
  error?: string;
}> {
  if (IS_STATIC_DEMO) {
    if (
      email.trim().toLowerCase() === "admin@laspalmas.la" &&
      password === "laspalmas-admin"
    ) {
      const user = {
        name: "Julian (Studio Director)",
        email: "admin@laspalmas.la",
      };
      const serialized = JSON.stringify(user);
      window.localStorage.setItem(SESSION_KEY, serialized);
      cachedRawSession = serialized;
      cachedParsedSession = user;
      notifyDemoStoreChange();
      return { ok: true, user };
    }
    return { ok: false, error: "Invalid email or password." };
  }

  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) return { ok: false, error: data.error || "Sign-in failed." };
  return { ok: true, user: data.user };
}

export async function logoutAdminApi(): Promise<void> {
  if (IS_STATIC_DEMO) {
    window.localStorage.removeItem(SESSION_KEY);
    cachedRawSession = null;
    cachedParsedSession = null;
    notifyDemoStoreChange();
    return;
  }
  await fetch("/api/admin/logout", { method: "POST" });
}

// ---------- Public Availability & Booking ----------

export async function fetchAvailabilityApi(
  date: string,
  staffId: number | "any"
): Promise<SlotAvailability[]> {
  if (IS_STATIC_DEMO) {
    const store = loadDemoStore();
    const allSlots = parseTimeSlots(store.settings.time_slots_json);
    const activeStaff = store.staff.filter((s) => s.active === 1);
    const weekday = getWeekdayKey(date);
    const activeBookings = store.bookings.filter(
      (b) =>
        b.booking_date === date &&
        b.status !== "cancelled" &&
        b.status !== "no_show"
    );

    if (staffId !== "any") {
      const barber = activeStaff.find((s) => s.id === staffId);
      if (!barber) return allSlots.map((time) => ({ time, available: false }));
      const worksToday = barber.available_days
        .split(",")
        .map((d) => d.trim())
        .includes(weekday);
      const busy = new Set(
        activeBookings
          .filter((b) => b.staff_id === staffId)
          .map((b) => b.booking_time)
      );
      return allSlots.map((time) => ({
        time,
        available: worksToday && !busy.has(time),
        reason: !worksToday
          ? `${barber.name} is off on ${weekday}`
          : busy.has(time)
          ? "Booked"
          : undefined,
      }));
    }

    const workingStaff = activeStaff.filter((s) =>
      s.available_days
        .split(",")
        .map((d) => d.trim())
        .includes(weekday)
    );
    return allSlots.map((time) => {
      const busyIds = new Set(
        activeBookings
          .filter((b) => b.booking_time === time)
          .map((b) => b.staff_id)
      );
      const free = workingStaff.filter((s) => !busyIds.has(s.id));
      return {
        time,
        available: free.length > 0,
        reason:
          workingStaff.length === 0
            ? "Studio closed"
            : free.length === 0
            ? "Fully booked"
            : undefined,
      };
    });
  }

  const res = await fetch(
    `/api/availability?date=${encodeURIComponent(date)}&staffId=${encodeURIComponent(
      String(staffId)
    )}`
  );
  if (!res.ok) return [];
  const data = (await res.json()) as { slots: SlotAvailability[] };
  return data.slots;
}

export async function createPublicBookingApi(input: {
  service_id: number;
  staff_id: number;
  booking_date: string;
  booking_time: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  notes: string;
}): Promise<{ ok: boolean; booking?: BookingRecord; error?: string }> {
  if (IS_STATIC_DEMO) {
    const store = loadDemoStore();
    const service = store.services.find(
      (s) => s.id === input.service_id && s.active === 1
    );
    if (!service) return { ok: false, error: "Selected service is unavailable." };

    let resolvedStaffId = input.staff_id;
    const weekday = getWeekdayKey(input.booking_date);
    const activeBookings = store.bookings.filter(
      (b) =>
        b.booking_date === input.booking_date &&
        b.booking_time === input.booking_time &&
        b.status !== "cancelled" &&
        b.status !== "no_show"
    );

    if (!resolvedStaffId) {
      const busyIds = new Set(activeBookings.map((b) => b.staff_id));
      const candidate = store.staff.find(
        (s) =>
          s.active === 1 &&
          s.available_days
            .split(",")
            .map((d) => d.trim())
            .includes(weekday) &&
          !busyIds.has(s.id)
      );
      if (!candidate) {
        return {
          ok: false,
          error: "No barbers are available for that slot. Please pick another time.",
        };
      }
      resolvedStaffId = candidate.id;
    }

    const barber = store.staff.find(
      (s) => s.id === resolvedStaffId && s.active === 1
    );
    if (!barber) return { ok: false, error: "Selected barber is unavailable." };

    const conflict = activeBookings.some((b) => b.staff_id === barber.id);
    if (conflict) {
      return {
        ok: false,
        error: `${barber.name} is already booked at ${input.booking_time}.`,
      };
    }

    const nextId =
      store.bookings.reduce((max, b) => Math.max(max, b.id), 0) + 1;
    const subtotal = service.price_cents;
    const fee = store.settings.booking_fee_cents;
    const booking: BookingRecord = {
      id: nextId,
      reference_code: `LP-${Math.floor(1000 + Math.random() * 9000)}`,
      service_id: service.id,
      staff_id: barber.id,
      booking_date: input.booking_date,
      booking_time: input.booking_time,
      client_name: input.client_name.trim(),
      client_email: input.client_email.trim(),
      client_phone: input.client_phone.trim(),
      notes: input.notes.trim(),
      subtotal_cents: subtotal,
      booking_fee_cents: fee,
      total_cents: subtotal + fee,
      status: "confirmed",
      created_at: new Date().toISOString(),
      service_name: service.name,
      service_duration: service.duration_minutes,
      staff_name: barber.name,
      staff_role: barber.role,
    };

    saveDemoStore({
      ...store,
      bookings: [booking, ...store.bookings],
    });
    return { ok: true, booking };
  }

  const res = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) {
    return { ok: false, error: data.error || "Unable to confirm appointment." };
  }
  return { ok: true, booking: data.booking };
}

// ---------- Admin Bookings ----------

export async function adminCreateBookingApi(input: {
  service_id: number;
  staff_id: number;
  booking_date: string;
  booking_time: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  notes: string;
}): Promise<{ ok: boolean; booking?: BookingRecord; error?: string }> {
  if (IS_STATIC_DEMO) {
    return createPublicBookingApi(input);
  }
  const res = await fetch("/api/admin/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) return { ok: false, error: data.error || "Could not create booking." };
  return { ok: true, booking: data.booking };
}

export async function adminUpdateBookingApi(
  id: number,
  updates: Partial<{
    status: BookingStatus;
    booking_date: string;
    booking_time: string;
    staff_id: number;
    service_id: number;
    notes: string;
  }>
): Promise<{ ok: boolean; booking?: BookingRecord; error?: string }> {
  if (IS_STATIC_DEMO) {
    const store = loadDemoStore();
    const existing = store.bookings.find((b) => b.id === id);
    if (!existing) return { ok: false, error: "Booking not found." };

    const nextStaffId = updates.staff_id ?? existing.staff_id;
    const nextServiceId = updates.service_id ?? existing.service_id;
    const nextDate = updates.booking_date ?? existing.booking_date;
    const nextTime = updates.booking_time ?? existing.booking_time;
    const nextStatus = updates.status ?? existing.status;

    if (nextStatus !== "cancelled" && nextStatus !== "no_show") {
      const conflict = store.bookings.some(
        (b) =>
          b.id !== id &&
          b.staff_id === nextStaffId &&
          b.booking_date === nextDate &&
          b.booking_time === nextTime &&
          b.status !== "cancelled" &&
          b.status !== "no_show"
      );
      if (conflict) {
        return { ok: false, error: "Time slot conflict for the selected barber." };
      }
    }

    const svc = store.services.find((s) => s.id === nextServiceId);
    const barber = store.staff.find((s) => s.id === nextStaffId);
    const subtotal = svc ? svc.price_cents : existing.subtotal_cents;
    const updated: BookingRecord = {
      ...existing,
      ...updates,
      subtotal_cents: subtotal,
      total_cents: subtotal + existing.booking_fee_cents,
      service_name: svc?.name ?? existing.service_name,
      service_duration: svc?.duration_minutes ?? existing.service_duration,
      staff_name: barber?.name ?? existing.staff_name,
      staff_role: barber?.role ?? existing.staff_role,
    };

    saveDemoStore({
      ...store,
      bookings: store.bookings.map((b) => (b.id === id ? updated : b)),
    });
    return { ok: true, booking: updated };
  }

  const res = await fetch(`/api/admin/bookings/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  const data = await res.json();
  if (!res.ok) return { ok: false, error: data.error || "Update failed." };
  return { ok: true, booking: data.booking };
}

export async function adminDeleteBookingApi(id: number): Promise<boolean> {
  if (IS_STATIC_DEMO) {
    const store = loadDemoStore();
    saveDemoStore({
      ...store,
      bookings: store.bookings.filter((b) => b.id !== id),
    });
    return true;
  }
  const res = await fetch(`/api/admin/bookings/${id}`, { method: "DELETE" });
  return res.ok;
}

// ---------- Admin Services ----------

export async function adminSaveServiceApi(
  id: number,
  payload: {
    name: string;
    description: string;
    duration_minutes: number;
    price_cents: number;
    icon: string;
    featured_on_home: number;
    active: number;
    sort_order: number;
  }
): Promise<{ ok: boolean; service?: ServiceItem; error?: string }> {
  if (IS_STATIC_DEMO) {
    const store = loadDemoStore();
    if (id) {
      const existing = store.services.find((s) => s.id === id);
      if (!existing) return { ok: false, error: "Service not found." };
      const updated: ServiceItem = { ...existing, ...payload };
      saveDemoStore({
        ...store,
        services: store.services.map((s) => (s.id === id ? updated : s)),
      });
      return { ok: true, service: updated };
    }
    const nextId =
      store.services.reduce((max, s) => Math.max(max, s.id), 0) + 1;
    const created: ServiceItem = {
      id: nextId,
      ...payload,
      created_at: new Date().toISOString(),
    };
    saveDemoStore({ ...store, services: [...store.services, created] });
    return { ok: true, service: created };
  }

  const res = await fetch(
    id ? `/api/admin/services/${id}` : "/api/admin/services",
    {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  const data = await res.json();
  if (!res.ok) return { ok: false, error: data.error || "Could not save service." };
  return { ok: true, service: data.service };
}

export async function adminDeleteServiceApi(
  id: number
): Promise<{ ok: boolean; error?: string }> {
  if (IS_STATIC_DEMO) {
    const store = loadDemoStore();
    if (store.bookings.some((b) => b.service_id === id)) {
      return {
        ok: false,
        error: "Cannot delete a service with existing bookings. Deactivate it instead.",
      };
    }
    saveDemoStore({
      ...store,
      services: store.services.filter((s) => s.id !== id),
    });
    return { ok: true };
  }
  const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
  const data = await res.json();
  if (!res.ok) return { ok: false, error: data.error || "Delete failed." };
  return { ok: true };
}

// ---------- Admin Staff ----------

export async function adminSaveStaffApi(
  id: number,
  payload: {
    name: string;
    role: string;
    bio: string;
    specialties: string;
    image_url: string;
    layout_variant: StaffLayoutVariant;
    available_days: string;
    active: number;
    sort_order: number;
  }
): Promise<{ ok: boolean; staff?: StaffMember; error?: string }> {
  if (IS_STATIC_DEMO) {
    const store = loadDemoStore();
    if (id) {
      const existing = store.staff.find((s) => s.id === id);
      if (!existing) return { ok: false, error: "Staff member not found." };
      const updated: StaffMember = { ...existing, ...payload };
      saveDemoStore({
        ...store,
        staff: store.staff.map((s) => (s.id === id ? updated : s)),
      });
      return { ok: true, staff: updated };
    }
    const nextId = store.staff.reduce((max, s) => Math.max(max, s.id), 0) + 1;
    const created: StaffMember = {
      id: nextId,
      ...payload,
      created_at: new Date().toISOString(),
    };
    saveDemoStore({ ...store, staff: [...store.staff, created] });
    return { ok: true, staff: created };
  }

  const res = await fetch(id ? `/api/admin/staff/${id}` : "/api/admin/staff", {
    method: id ? "PATCH" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) return { ok: false, error: data.error || "Could not save staff." };
  return { ok: true, staff: data.staff };
}

export async function adminDeleteStaffApi(
  id: number
): Promise<{ ok: boolean; error?: string }> {
  if (IS_STATIC_DEMO) {
    const store = loadDemoStore();
    if (store.bookings.some((b) => b.staff_id === id)) {
      return {
        ok: false,
        error: "Cannot delete a barber with existing bookings. Deactivate them instead.",
      };
    }
    saveDemoStore({
      ...store,
      staff: store.staff.filter((s) => s.id !== id),
    });
    return { ok: true };
  }
  const res = await fetch(`/api/admin/staff/${id}`, { method: "DELETE" });
  const data = await res.json();
  if (!res.ok) return { ok: false, error: data.error || "Delete failed." };
  return { ok: true };
}

// ---------- Admin Settings & Upload ----------

export async function adminUpdateSettingsApi(
  payload: Partial<SiteSettings>
): Promise<{ ok: boolean; settings?: SiteSettings; error?: string }> {
  if (IS_STATIC_DEMO) {
    const store = loadDemoStore();
    const updated: SiteSettings = {
      ...store.settings,
      ...payload,
      updated_at: new Date().toISOString(),
    };
    saveDemoStore({ ...store, settings: updated });
    return { ok: true, settings: updated };
  }

  const res = await fetch("/api/admin/settings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) return { ok: false, error: data.error || "Failed to save." };
  return { ok: true, settings: data.settings };
}

export async function adminUploadImageApi(
  file: File
): Promise<{ ok: boolean; url?: string; error?: string }> {
  if (IS_STATIC_DEMO) {
    if (file.size > 2 * 1024 * 1024) {
      return {
        ok: false,
        error: "In static preview mode, keep uploaded images under 2 MB.",
      };
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () =>
        resolve({ ok: true, url: String(reader.result || "") });
      reader.onerror = () => resolve({ ok: false, error: "Could not read file." });
      reader.readAsDataURL(file);
    });
  }

  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) return { ok: false, error: data.error || "Upload failed." };
  return { ok: true, url: data.url };
}
