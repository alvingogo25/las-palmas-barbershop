import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";
import { toIsoDateString } from "./format";
import type {
  AdminUser,
  BookingRecord,
  BookingStatus,
  ServiceItem,
  SiteSettings,
  StaffLayoutVariant,
  StaffMember,
} from "./types";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "las-palmas.db");

declare global {
  var __lasPalmasDb: DatabaseSync | undefined;
}

function getDb(): DatabaseSync {
  if (globalThis.__lasPalmasDb) {
    return globalThis.__lasPalmasDb;
  }
  fs.mkdirSync(DB_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  seedDatabase(db);
  globalThis.__lasPalmasDb = db;
  return db;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      brand_name TEXT NOT NULL,
      brand_tagline TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      emblem_url TEXT NOT NULL,
      monogram_url TEXT NOT NULL,
      walk_ins_enabled INTEGER NOT NULL DEFAULT 1,
      walk_ins_badge TEXT NOT NULL,
      hero_headline_prefix TEXT NOT NULL,
      hero_headline_italic TEXT NOT NULL,
      hero_headline_suffix TEXT NOT NULL,
      hero_subheadline TEXT NOT NULL,
      hero_primary_cta TEXT NOT NULL,
      hero_secondary_cta TEXT NOT NULL,
      hero_image_url TEXT NOT NULL,
      ethos_eyebrow TEXT NOT NULL,
      ethos_heading TEXT NOT NULL,
      ethos_quote TEXT NOT NULL,
      ethos_body_1 TEXT NOT NULL,
      ethos_body_2 TEXT NOT NULL,
      ethos_caption TEXT NOT NULL,
      ethos_image_url TEXT NOT NULL,
      menu_eyebrow TEXT NOT NULL,
      menu_heading TEXT NOT NULL,
      staff_heading TEXT NOT NULL,
      staff_subheadline TEXT NOT NULL,
      staff_quote TEXT NOT NULL,
      booking_heading TEXT NOT NULL,
      booking_subheadline TEXT NOT NULL,
      booking_fee_cents INTEGER NOT NULL DEFAULT 250,
      cancellation_policy TEXT NOT NULL,
      time_slots_json TEXT NOT NULL,
      location_eyebrow TEXT NOT NULL,
      location_heading TEXT NOT NULL,
      villa_heading TEXT NOT NULL,
      address_line_1 TEXT NOT NULL,
      address_line_2 TEXT NOT NULL,
      hours_primary_days TEXT NOT NULL,
      hours_primary_time TEXT NOT NULL,
      hours_secondary_days TEXT NOT NULL,
      hours_secondary_time TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      instagram_url TEXT NOT NULL,
      directions_url TEXT NOT NULL,
      map_image_url TEXT NOT NULL,
      villa_image_url TEXT NOT NULL,
      footer_copyright TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      price_cents INTEGER NOT NULL,
      icon TEXT NOT NULL DEFAULT 'content_cut',
      featured_on_home INTEGER NOT NULL DEFAULT 1,
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS staff (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      bio TEXT NOT NULL,
      specialties TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      layout_variant TEXT NOT NULL DEFAULT 'standard',
      available_days TEXT NOT NULL DEFAULT 'Tue,Wed,Thu,Fri,Sat',
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT NOT NULL UNIQUE,
      service_id INTEGER NOT NULL,
      staff_id INTEGER NOT NULL,
      booking_date TEXT NOT NULL,
      booking_time TEXT NOT NULL,
      client_name TEXT NOT NULL,
      client_email TEXT NOT NULL,
      client_phone TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      subtotal_cents INTEGER NOT NULL,
      booking_fee_cents INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT,
      FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE RESTRICT
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_date_staff
      ON bookings(booking_date, staff_id, booking_time);

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedDatabase(db: DatabaseSync): void {
  const existingSettings = db
    .prepare("SELECT id FROM site_settings WHERE id = 1")
    .get();

  if (!existingSettings) {
    db.prepare(`
      INSERT INTO site_settings (
        id, brand_name, brand_tagline, logo_url, emblem_url, monogram_url,
        walk_ins_enabled, walk_ins_badge,
        hero_headline_prefix, hero_headline_italic, hero_headline_suffix,
        hero_subheadline, hero_primary_cta, hero_secondary_cta, hero_image_url,
        ethos_eyebrow, ethos_heading, ethos_quote, ethos_body_1, ethos_body_2,
        ethos_caption, ethos_image_url,
        menu_eyebrow, menu_heading,
        staff_heading, staff_subheadline, staff_quote,
        booking_heading, booking_subheadline, booking_fee_cents,
        cancellation_policy, time_slots_json,
        location_eyebrow, location_heading, villa_heading,
        address_line_1, address_line_2,
        hours_primary_days, hours_primary_time,
        hours_secondary_days, hours_secondary_time,
        phone, email, instagram_url, directions_url,
        map_image_url, villa_image_url, footer_copyright
      ) VALUES (
        1, ?, ?, ?, ?, ?,
        ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?,
        ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?,
        ?, ?, ?,
        ?, ?,
        ?, ?,
        ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?
      )
    `).run(
      "LAS PALMAS",
      "Las Palmas Barbershop",
      "/images/logo-primary.png",
      "/images/logo-emblem.png",
      "/images/logo-monogram.png",
      1,
      "Now accepting walk-ins",
      "Precision",
      "in",
      "Quiet.",
      "An architectural approach to grooming. Located in the heart of Silver Lake, we pair heritage techniques with modern minimalist aesthetics.",
      "Secure an Appointment",
      "View Offerings",
      "/images/hero-interior.png",
      "Our Ethos",
      "The Art of the Cut",
      '"We believe a haircut is a structural dialogue between the barber and the individual."',
      "Las Palmas was founded on the principle of 'Architectural Grooming.' We strip away the noise of the traditional barbershop, focusing instead on the geometry of the head and the texture of the hair.",
      "In our studio, silence is as important as the sound of the blade. It allows for a meditative focus that results in unparalleled precision.",
      "Curated by LA's Finest Technicians",
      "/images/ethos-shears.png",
      "The Menu",
      "Service Architecture",
      "The Architects of Style",
      "Meet the artisans behind the chair. Our team blends mid-century tradition with the progressive spirit of Silver Lake, crafting looks that are as structural as they are personal.",
      '"Style is the architecture of the spirit, rendered in hair and linen."',
      "Secure Your Session",
      "Select your preferred grooming service and schedule a time with our expert barbers in Silver Lake.",
      250,
      "Free cancellation up to 24 hours before your session.",
      JSON.stringify([
        "09:00 AM",
        "10:30 AM",
        "11:15 AM",
        "01:45 PM",
        "03:00 PM",
        "04:30 PM",
      ]),
      "Visit Us",
      "Silver Lake Studio",
      "Visit Our Villa",
      "1420 Sunset Blvd",
      "Los Angeles, CA 90026",
      "Tuesday — Saturday",
      "10:00 AM — 8:00 PM",
      "Sunday",
      "10:00 AM — 5:00 PM",
      "(323) 555-0192",
      "hello@laspalmas.la",
      "https://instagram.com",
      "https://maps.google.com/?q=1420+Sunset+Blvd+Los+Angeles+CA+90026",
      "/images/location-map.png",
      "/images/location-villa.png",
      "© 2026 Las Palmas Barbershop. Established in Silver Lake."
    );
  }

  const serviceCount = db
    .prepare("SELECT COUNT(*) as count FROM services")
    .get() as { count: number };

  if (serviceCount.count === 0) {
    const insertService = db.prepare(`
      INSERT INTO services (name, description, duration_minutes, price_cents, icon, featured_on_home, active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `);
    insertService.run(
      "Signature Cut",
      "Precision scissor work and fade architecture, finished with bespoke styling.",
      45,
      8500,
      "content_cut",
      1,
      1
    );
    insertService.run(
      "Beard Architecture",
      "Scouring, shaping, conditioning, and hot towel refinement.",
      30,
      5500,
      "face",
      1,
      2
    );
    insertService.run(
      "Full Ritual",
      "The complete experience. Signature cut, beard architecture, and scalp treatment.",
      75,
      13000,
      "spa",
      1,
      3
    );
    insertService.run(
      "Hot Towel Shave",
      "Traditional straight razor shave with essential oil steamed towels.",
      30,
      5000,
      "water_drop",
      0,
      4
    );
  }

  const staffCount = db
    .prepare("SELECT COUNT(*) as count FROM staff")
    .get() as { count: number };

  if (staffCount.count === 0) {
    const insertStaff = db.prepare(`
      INSERT INTO staff (name, role, bio, specialties, image_url, layout_variant, available_days, active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    insertStaff.run(
      "Julian",
      "Founder",
      "With two decades of experience across London and Los Angeles, Julian envisioned Las Palmas as a sanctuary for classic geometry and modern texture. He specializes in structural scissor work and executive silhouettes.",
      "Structural Scissor Work, Executive Silhouettes",
      "/images/staff-julian.png",
      "hero",
      "Tue,Wed,Thu,Fri,Sat",
      1
    );
    insertStaff.run(
      "Elena",
      "Senior Lead",
      'A master of the straight-razor shave and soft-tapered fades, Elena brings an editorial eye to every client. Her philosophy is rooted in the "lived-in" aesthetic of East LA.',
      "Straight-Razor Shaves, Soft-Tapered Fades",
      "/images/staff-elena.png",
      "lead",
      "Tue,Wed,Thu,Fri,Sat",
      2
    );
    insertStaff.run(
      "Marcus",
      "Resident Barber",
      "Marcus bridges the gap between traditional barbering and contemporary fashion. Known for his precision beard sculpting and rhythmic flow.",
      "Beard Sculpting, Precision Tapers",
      "/images/staff-marcus.png",
      "standard",
      "Wed,Thu,Fri,Sat,Sun",
      3
    );
    insertStaff.run(
      "Sarah",
      "Resident Barber",
      "Sarah specializes in gender-neutral styling and long-hair maintenance. Her technique focuses on natural movement and architectural balance.",
      "Long-Hair Maintenance, Gender-Neutral Styling",
      "/images/staff-sarah.png",
      "standard",
      "Tue,Thu,Fri,Sat,Sun",
      4
    );
    insertStaff.run(
      "Oliver",
      "Resident Barber",
      "A rising star in the LA barber scene, Oliver brings high energy and technical mastery to skin fades and creative patterns.",
      "Skin Fades, Textural Crops",
      "/images/staff-oliver.png",
      "standard",
      "Tue,Wed,Fri,Sat,Sun",
      5
    );
  }

  const adminCount = db
    .prepare("SELECT COUNT(*) as count FROM admin_users")
    .get() as { count: number };

  if (adminCount.count === 0) {
    const email = (process.env.CMS_ADMIN_EMAIL || "admin@laspalmas.la").toLowerCase();
    const password = process.env.CMS_ADMIN_PASSWORD || "laspalmas-admin";
    db.prepare(`
      INSERT INTO admin_users (email, name, password_hash)
      VALUES (?, ?, ?)
    `).run(email, "Julian (Studio Director)", hashPassword(password));
  }

  const bookingCount = db
    .prepare("SELECT COUNT(*) as count FROM bookings")
    .get() as { count: number };

  if (bookingCount.count === 0) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);
    const d1 = toIsoDateString(tomorrow);
    const d2 = toIsoDateString(dayAfter);

    const insertBooking = db.prepare(`
      INSERT INTO bookings (
        reference_code, service_id, staff_id, booking_date, booking_time,
        client_name, client_email, client_phone, notes,
        subtotal_cents, booking_fee_cents, total_cents, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertBooking.run(
      "LP-2041",
      1,
      1,
      d1,
      "10:30 AM",
      "Mateo Alvarez",
      "mateo.alvarez@example.com",
      "(323) 555-0148",
      "Prefer scissors on top, low taper around ears.",
      8500,
      250,
      8750,
      "confirmed"
    );
    insertBooking.run(
      "LP-2042",
      3,
      2,
      d1,
      "01:45 PM",
      "Devon Brooks",
      "devon.brooks@example.com",
      "(213) 555-0183",
      "Preparing for gallery opening Friday evening.",
      13000,
      250,
      13250,
      "confirmed"
    );
    insertBooking.run(
      "LP-2043",
      2,
      3,
      d2,
      "11:15 AM",
      "Soren Lindqvist",
      "soren.l@example.com",
      "(310) 555-0129",
      "Keep length on chin, crisp cheek line.",
      5500,
      250,
      5750,
      "pending"
    );
    insertBooking.run(
      "LP-2044",
      4,
      5,
      d2,
      "03:00 PM",
      "Camille Laurent",
      "camille.laurent@example.com",
      "(323) 555-0177",
      "",
      5000,
      250,
      5250,
      "confirmed"
    );
  }
}

function toPlain<T>(row: unknown): T {
  return Object.assign({}, row) as T;
}

function toPlainOrNull<T>(row: unknown): T | null {
  return row ? (Object.assign({}, row) as T) : null;
}

function toPlainList<T>(rows: unknown[]): T[] {
  return rows.map((row) => Object.assign({}, row) as T);
}

// ---------- Site Settings ----------

export function getSiteSettings(): SiteSettings {
  const db = getDb();
  return toPlain<SiteSettings>(
    db.prepare("SELECT * FROM site_settings WHERE id = 1").get()
  );
}

export function updateSiteSettings(
  updates: Partial<Omit<SiteSettings, "id" | "updated_at">>
): SiteSettings {
  const db = getDb();
  const allowedKeys = [
    "brand_name",
    "brand_tagline",
    "logo_url",
    "emblem_url",
    "monogram_url",
    "walk_ins_enabled",
    "walk_ins_badge",
    "hero_headline_prefix",
    "hero_headline_italic",
    "hero_headline_suffix",
    "hero_subheadline",
    "hero_primary_cta",
    "hero_secondary_cta",
    "hero_image_url",
    "ethos_eyebrow",
    "ethos_heading",
    "ethos_quote",
    "ethos_body_1",
    "ethos_body_2",
    "ethos_caption",
    "ethos_image_url",
    "menu_eyebrow",
    "menu_heading",
    "staff_heading",
    "staff_subheadline",
    "staff_quote",
    "booking_heading",
    "booking_subheadline",
    "booking_fee_cents",
    "cancellation_policy",
    "time_slots_json",
    "location_eyebrow",
    "location_heading",
    "villa_heading",
    "address_line_1",
    "address_line_2",
    "hours_primary_days",
    "hours_primary_time",
    "hours_secondary_days",
    "hours_secondary_time",
    "phone",
    "email",
    "instagram_url",
    "directions_url",
    "map_image_url",
    "villa_image_url",
    "footer_copyright",
  ] as const;

  const entries: Array<[string, string | number]> = [];
  for (const key of allowedKeys) {
    if (updates[key] !== undefined) {
      entries.push([key, updates[key] as string | number]);
    }
  }

  if (entries.length > 0) {
    const setClause = entries.map(([k]) => `${k} = ?`).join(", ");
    const values = entries.map(([, v]) => v);
    db.prepare(
      `UPDATE site_settings SET ${setClause}, updated_at = datetime('now') WHERE id = 1`
    ).run(...values);
  }
  return getSiteSettings();
}

// ---------- Services ----------

export function listServices(options?: { activeOnly?: boolean; featuredOnly?: boolean }): ServiceItem[] {
  const db = getDb();
  const clauses: string[] = [];
  if (options?.activeOnly) clauses.push("active = 1");
  if (options?.featuredOnly) clauses.push("featured_on_home = 1");
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return toPlainList<ServiceItem>(
    db.prepare(`SELECT * FROM services ${where} ORDER BY sort_order ASC, id ASC`).all()
  );
}

export function getServiceById(id: number): ServiceItem | null {
  const db = getDb();
  return toPlainOrNull<ServiceItem>(
    db.prepare("SELECT * FROM services WHERE id = ?").get(id)
  );
}

export function createService(input: {
  name: string;
  description: string;
  duration_minutes: number;
  price_cents: number;
  icon: string;
  featured_on_home: number;
  active: number;
  sort_order: number;
}): ServiceItem {
  const db = getDb();
  const result = db
    .prepare(`
      INSERT INTO services (name, description, duration_minutes, price_cents, icon, featured_on_home, active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      input.name,
      input.description,
      input.duration_minutes,
      input.price_cents,
      input.icon,
      input.featured_on_home,
      input.active,
      input.sort_order
    );
  return getServiceById(Number(result.lastInsertRowid))!;
}

export function updateService(
  id: number,
  input: Partial<{
    name: string;
    description: string;
    duration_minutes: number;
    price_cents: number;
    icon: string;
    featured_on_home: number;
    active: number;
    sort_order: number;
  }>
): ServiceItem | null {
  const db = getDb();
  const existing = getServiceById(id);
  if (!existing) return null;
  const merged = { ...existing, ...input };
  db.prepare(`
    UPDATE services
    SET name = ?, description = ?, duration_minutes = ?, price_cents = ?,
        icon = ?, featured_on_home = ?, active = ?, sort_order = ?
    WHERE id = ?
  `).run(
    merged.name,
    merged.description,
    merged.duration_minutes,
    merged.price_cents,
    merged.icon,
    merged.featured_on_home,
    merged.active,
    merged.sort_order,
    id
  );
  return getServiceById(id);
}

export function deleteService(id: number): { ok: boolean; error?: string } {
  const db = getDb();
  const ref = db
    .prepare("SELECT COUNT(*) as count FROM bookings WHERE service_id = ?")
    .get(id) as { count: number };
  if (ref.count > 0) {
    return {
      ok: false,
      error: "Cannot delete a service with existing bookings. Deactivate it instead.",
    };
  }
  db.prepare("DELETE FROM services WHERE id = ?").run(id);
  return { ok: true };
}

// ---------- Staff ----------

export function listStaff(options?: { activeOnly?: boolean }): StaffMember[] {
  const db = getDb();
  const where = options?.activeOnly ? "WHERE active = 1" : "";
  return toPlainList<StaffMember>(
    db.prepare(`SELECT * FROM staff ${where} ORDER BY sort_order ASC, id ASC`).all()
  );
}

export function getStaffById(id: number): StaffMember | null {
  const db = getDb();
  return toPlainOrNull<StaffMember>(
    db.prepare("SELECT * FROM staff WHERE id = ?").get(id)
  );
}

export function createStaff(input: {
  name: string;
  role: string;
  bio: string;
  specialties: string;
  image_url: string;
  layout_variant: StaffLayoutVariant;
  available_days: string;
  active: number;
  sort_order: number;
}): StaffMember {
  const db = getDb();
  const result = db
    .prepare(`
      INSERT INTO staff (name, role, bio, specialties, image_url, layout_variant, available_days, active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      input.name,
      input.role,
      input.bio,
      input.specialties,
      input.image_url,
      input.layout_variant,
      input.available_days,
      input.active,
      input.sort_order
    );
  return getStaffById(Number(result.lastInsertRowid))!;
}

export function updateStaff(
  id: number,
  input: Partial<{
    name: string;
    role: string;
    bio: string;
    specialties: string;
    image_url: string;
    layout_variant: StaffLayoutVariant;
    available_days: string;
    active: number;
    sort_order: number;
  }>
): StaffMember | null {
  const db = getDb();
  const existing = getStaffById(id);
  if (!existing) return null;
  const merged = { ...existing, ...input };
  db.prepare(`
    UPDATE staff
    SET name = ?, role = ?, bio = ?, specialties = ?, image_url = ?,
        layout_variant = ?, available_days = ?, active = ?, sort_order = ?
    WHERE id = ?
  `).run(
    merged.name,
    merged.role,
    merged.bio,
    merged.specialties,
    merged.image_url,
    merged.layout_variant,
    merged.available_days,
    merged.active,
    merged.sort_order,
    id
  );
  return getStaffById(id);
}

export function deleteStaff(id: number): { ok: boolean; error?: string } {
  const db = getDb();
  const ref = db
    .prepare("SELECT COUNT(*) as count FROM bookings WHERE staff_id = ?")
    .get(id) as { count: number };
  if (ref.count > 0) {
    return {
      ok: false,
      error: "Cannot delete a barber with existing bookings. Deactivate them instead.",
    };
  }
  db.prepare("DELETE FROM staff WHERE id = ?").run(id);
  return { ok: true };
}

// ---------- Bookings ----------

export function listBookings(filters?: {
  status?: string;
  date?: string;
  staffId?: number;
  search?: string;
}): BookingRecord[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (filters?.status && filters.status !== "all") {
    clauses.push("b.status = ?");
    params.push(filters.status);
  }
  if (filters?.date) {
    clauses.push("b.booking_date = ?");
    params.push(filters.date);
  }
  if (filters?.staffId) {
    clauses.push("b.staff_id = ?");
    params.push(filters.staffId);
  }
  if (filters?.search && filters.search.trim()) {
    const q = `%${filters.search.trim()}%`;
    clauses.push(
      "(b.client_name LIKE ? OR b.client_email LIKE ? OR b.reference_code LIKE ? OR s.name LIKE ? OR st.name LIKE ?)"
    );
    params.push(q, q, q, q, q);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return toPlainList<BookingRecord>(
    db
      .prepare(`
      SELECT
        b.*,
        s.name as service_name,
        s.duration_minutes as service_duration,
        st.name as staff_name,
        st.role as staff_role
      FROM bookings b
      JOIN services s ON s.id = b.service_id
      JOIN staff st ON st.id = b.staff_id
      ${where}
      ORDER BY b.booking_date ASC, b.booking_time ASC, b.id DESC
    `)
      .all(...params)
  );
}

export function getBookingById(id: number): BookingRecord | null {
  const db = getDb();
  return toPlainOrNull<BookingRecord>(
    db
      .prepare(`
        SELECT
          b.*,
          s.name as service_name,
          s.duration_minutes as service_duration,
          st.name as staff_name,
          st.role as staff_role
        FROM bookings b
        JOIN services s ON s.id = b.service_id
        JOIN staff st ON st.id = b.staff_id
        WHERE b.id = ?
      `)
      .get(id)
  );
}

export function getBookedSlots(date: string, staffId?: number): Array<{ staff_id: number; booking_time: string }> {
  const db = getDb();
  if (staffId) {
    return toPlainList<{ staff_id: number; booking_time: string }>(
      db
        .prepare(`
        SELECT staff_id, booking_time FROM bookings
        WHERE booking_date = ? AND staff_id = ? AND status NOT IN ('cancelled', 'no_show')
      `)
        .all(date, staffId)
    );
  }
  return toPlainList<{ staff_id: number; booking_time: string }>(
    db
      .prepare(`
      SELECT staff_id, booking_time FROM bookings
      WHERE booking_date = ? AND status NOT IN ('cancelled', 'no_show')
    `)
      .all(date)
  );
}

export function createBooking(input: {
  service_id: number;
  staff_id: number;
  booking_date: string;
  booking_time: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  notes?: string;
}): { booking?: BookingRecord; error?: string } {
  const db = getDb();
  const service = getServiceById(input.service_id);
  if (!service || !service.active) {
    return { error: "Selected service is no longer available." };
  }
  const staff = getStaffById(input.staff_id);
  if (!staff || !staff.active) {
    return { error: "Selected barber is no longer available." };
  }

  const conflict = db
    .prepare(`
      SELECT id FROM bookings
      WHERE staff_id = ? AND booking_date = ? AND booking_time = ?
        AND status NOT IN ('cancelled', 'no_show')
    `)
    .get(input.staff_id, input.booking_date, input.booking_time);

  if (conflict) {
    return {
      error: `${staff.name} is already booked at ${input.booking_time} on ${input.booking_date}. Please select another time or barber.`,
    };
  }

  const settings = getSiteSettings();
  const subtotal = service.price_cents;
  const fee = settings.booking_fee_cents;
  const total = subtotal + fee;
  const referenceCode = `LP-${crypto.randomInt(1000, 9999)}`;

  const result = db
    .prepare(`
      INSERT INTO bookings (
        reference_code, service_id, staff_id, booking_date, booking_time,
        client_name, client_email, client_phone, notes,
        subtotal_cents, booking_fee_cents, total_cents, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')
    `)
    .run(
      referenceCode,
      service.id,
      staff.id,
      input.booking_date,
      input.booking_time,
      input.client_name.trim(),
      input.client_email.trim(),
      input.client_phone.trim(),
      (input.notes || "").trim(),
      subtotal,
      fee,
      total
    );

  return { booking: getBookingById(Number(result.lastInsertRowid))! };
}

export function updateBooking(
  id: number,
  input: Partial<{
    status: BookingStatus;
    booking_date: string;
    booking_time: string;
    staff_id: number;
    service_id: number;
    notes: string;
  }>
): { booking?: BookingRecord; error?: string } {
  const db = getDb();
  const existing = getBookingById(id);
  if (!existing) return { error: "Booking not found." };

  const nextStaffId = input.staff_id ?? existing.staff_id;
  const nextDate = input.booking_date ?? existing.booking_date;
  const nextTime = input.booking_time ?? existing.booking_time;
  const nextStatus = input.status ?? existing.status;
  const nextServiceId = input.service_id ?? existing.service_id;
  const nextNotes = input.notes ?? existing.notes;

  if (nextStatus !== "cancelled" && nextStatus !== "no_show") {
    const conflict = db
      .prepare(`
        SELECT id FROM bookings
        WHERE id != ? AND staff_id = ? AND booking_date = ? AND booking_time = ?
          AND status NOT IN ('cancelled', 'no_show')
      `)
      .get(id, nextStaffId, nextDate, nextTime);
    if (conflict) {
      return { error: "Time slot conflict for the selected barber." };
    }
  }

  let subtotal = existing.subtotal_cents;
  let total = existing.total_cents;
  if (nextServiceId !== existing.service_id) {
    const svc = getServiceById(nextServiceId);
    if (svc) {
      subtotal = svc.price_cents;
      total = subtotal + existing.booking_fee_cents;
    }
  }

  db.prepare(`
    UPDATE bookings
    SET status = ?, booking_date = ?, booking_time = ?, staff_id = ?,
        service_id = ?, notes = ?, subtotal_cents = ?, total_cents = ?
    WHERE id = ?
  `).run(
    nextStatus,
    nextDate,
    nextTime,
    nextStaffId,
    nextServiceId,
    nextNotes,
    subtotal,
    total,
    id
  );

  return { booking: getBookingById(id)! };
}

export function deleteBooking(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM bookings WHERE id = ?").run(id);
  return Number(res.changes) > 0;
}

// ---------- Admin Users ----------

export function getAdminByEmail(email: string): AdminUser | null {
  const db = getDb();
  return toPlainOrNull<AdminUser>(
    db
      .prepare("SELECT * FROM admin_users WHERE lower(email) = lower(?)")
      .get(email.trim())
  );
}
