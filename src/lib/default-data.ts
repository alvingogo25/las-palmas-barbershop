import type {
  BookingRecord,
  ServiceItem,
  SiteSettings,
  StaffMember,
} from "./types";
import { toIsoDateString } from "./format";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const IS_STATIC_DEMO = process.env.NEXT_PUBLIC_STATIC_DEMO === "true";

export function assetUrl(url: string): string {
  if (!url) return url;
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:") ||
    url.startsWith("blob:")
  ) {
    return url;
  }
  if (BASE_PATH && url.startsWith(BASE_PATH + "/")) {
    return url;
  }
  if (url.startsWith("/")) {
    return `${BASE_PATH}${url}`;
  }
  return url;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  brand_name: "LAS PALMAS",
  brand_tagline: "Las Palmas Barbershop",
  logo_url: "/images/logo-primary.png",
  emblem_url: "/images/logo-emblem.png",
  monogram_url: "/images/logo-monogram.png",
  walk_ins_enabled: 1,
  walk_ins_badge: "Now accepting walk-ins",
  hero_headline_prefix: "Precision",
  hero_headline_italic: "in",
  hero_headline_suffix: "Quiet.",
  hero_subheadline:
    "An architectural approach to grooming. Located in the heart of Silver Lake, we pair heritage techniques with modern minimalist aesthetics.",
  hero_primary_cta: "Secure an Appointment",
  hero_secondary_cta: "View Offerings",
  hero_image_url: "/images/hero-interior.png",
  ethos_eyebrow: "Our Ethos",
  ethos_heading: "The Art of the Cut",
  ethos_quote:
    '"We believe a haircut is a structural dialogue between the barber and the individual."',
  ethos_body_1:
    "Las Palmas was founded on the principle of 'Architectural Grooming.' We strip away the noise of the traditional barbershop, focusing instead on the geometry of the head and the texture of the hair.",
  ethos_body_2:
    "In our studio, silence is as important as the sound of the blade. It allows for a meditative focus that results in unparalleled precision.",
  ethos_caption: "Curated by LA's Finest Technicians",
  ethos_image_url: "/images/ethos-shears.png",
  menu_eyebrow: "The Menu",
  menu_heading: "Service Architecture",
  staff_heading: "The Architects of Style",
  staff_subheadline:
    "Meet the artisans behind the chair. Our team blends mid-century tradition with the progressive spirit of Silver Lake, crafting looks that are as structural as they are personal.",
  staff_quote:
    '"Style is the architecture of the spirit, rendered in hair and linen."',
  booking_heading: "Secure Your Session",
  booking_subheadline:
    "Select your preferred grooming service and schedule a time with our expert barbers in Silver Lake.",
  booking_fee_cents: 250,
  cancellation_policy: "Free cancellation up to 24 hours before your session.",
  time_slots_json: JSON.stringify([
    "09:00 AM",
    "10:30 AM",
    "11:15 AM",
    "01:45 PM",
    "03:00 PM",
    "04:30 PM",
  ]),
  location_eyebrow: "Visit Us",
  location_heading: "Silver Lake Studio",
  villa_heading: "Visit Our Villa",
  address_line_1: "1420 Sunset Blvd",
  address_line_2: "Los Angeles, CA 90026",
  hours_primary_days: "Tuesday — Saturday",
  hours_primary_time: "10:00 AM — 8:00 PM",
  hours_secondary_days: "Sunday",
  hours_secondary_time: "10:00 AM — 5:00 PM",
  phone: "(323) 555-0192",
  email: "hello@laspalmas.la",
  instagram_url: "https://instagram.com",
  directions_url:
    "https://maps.google.com/?q=1420+Sunset+Blvd+Los+Angeles+CA+90026",
  map_image_url: "/images/location-map.png",
  villa_image_url: "/images/location-villa.png",
  footer_copyright: "© 2026 Las Palmas Barbershop. Established in Silver Lake.",
  updated_at: "2026-12-14T00:00:00.000Z",
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 1,
    name: "Signature Cut",
    description:
      "Precision scissor work and fade architecture, finished with bespoke styling.",
    duration_minutes: 45,
    price_cents: 8500,
    icon: "content_cut",
    featured_on_home: 1,
    active: 1,
    sort_order: 1,
    created_at: "2026-12-14T00:00:00.000Z",
  },
  {
    id: 2,
    name: "Beard Architecture",
    description: "Scouring, shaping, conditioning, and hot towel refinement.",
    duration_minutes: 30,
    price_cents: 5500,
    icon: "face",
    featured_on_home: 1,
    active: 1,
    sort_order: 2,
    created_at: "2026-12-14T00:00:00.000Z",
  },
  {
    id: 3,
    name: "Full Ritual",
    description:
      "The complete experience. Signature cut, beard architecture, and scalp treatment.",
    duration_minutes: 75,
    price_cents: 13000,
    icon: "spa",
    featured_on_home: 1,
    active: 1,
    sort_order: 3,
    created_at: "2026-12-14T00:00:00.000Z",
  },
  {
    id: 4,
    name: "Hot Towel Shave",
    description:
      "Traditional straight razor shave with essential oil steamed towels.",
    duration_minutes: 30,
    price_cents: 5000,
    icon: "water_drop",
    featured_on_home: 0,
    active: 1,
    sort_order: 4,
    created_at: "2026-12-14T00:00:00.000Z",
  },
];

export const DEFAULT_STAFF: StaffMember[] = [
  {
    id: 1,
    name: "Julian",
    role: "Founder",
    bio: "With two decades of experience across London and Los Angeles, Julian envisioned Las Palmas as a sanctuary for classic geometry and modern texture. He specializes in structural scissor work and executive silhouettes.",
    specialties: "Structural Scissor Work, Executive Silhouettes",
    image_url: "/images/staff-julian.png",
    layout_variant: "hero",
    available_days: "Tue,Wed,Thu,Fri,Sat",
    active: 1,
    sort_order: 1,
    created_at: "2026-12-14T00:00:00.000Z",
  },
  {
    id: 2,
    name: "Elena",
    role: "Senior Lead",
    bio: 'A master of the straight-razor shave and soft-tapered fades, Elena brings an editorial eye to every client. Her philosophy is rooted in the "lived-in" aesthetic of East LA.',
    specialties: "Straight-Razor Shaves, Soft-Tapered Fades",
    image_url: "/images/staff-elena.png",
    layout_variant: "lead",
    available_days: "Tue,Wed,Thu,Fri,Sat",
    active: 1,
    sort_order: 2,
    created_at: "2026-12-14T00:00:00.000Z",
  },
  {
    id: 3,
    name: "Marcus",
    role: "Resident Barber",
    bio: "Marcus bridges the gap between traditional barbering and contemporary fashion. Known for his precision beard sculpting and rhythmic flow.",
    specialties: "Beard Sculpting, Precision Tapers",
    image_url: "/images/staff-marcus.png",
    layout_variant: "standard",
    available_days: "Wed,Thu,Fri,Sat,Sun",
    active: 1,
    sort_order: 3,
    created_at: "2026-12-14T00:00:00.000Z",
  },
  {
    id: 4,
    name: "Sarah",
    role: "Resident Barber",
    bio: "Sarah specializes in gender-neutral styling and long-hair maintenance. Her technique focuses on natural movement and architectural balance.",
    specialties: "Long-Hair Maintenance, Gender-Neutral Styling",
    image_url: "/images/staff-sarah.png",
    layout_variant: "standard",
    available_days: "Tue,Thu,Fri,Sat,Sun",
    active: 1,
    sort_order: 4,
    created_at: "2026-12-14T00:00:00.000Z",
  },
  {
    id: 5,
    name: "Oliver",
    role: "Resident Barber",
    bio: "A rising star in the LA barber scene, Oliver brings high energy and technical mastery to skin fades and creative patterns.",
    specialties: "Skin Fades, Textural Crops",
    image_url: "/images/staff-oliver.png",
    layout_variant: "standard",
    available_days: "Tue,Wed,Fri,Sat,Sun",
    active: 1,
    sort_order: 5,
    created_at: "2026-12-14T00:00:00.000Z",
  },
];

export function createDefaultBookings(): BookingRecord[] {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date();
  dayAfter.setDate(dayAfter.getDate() + 2);
  const d1 = toIsoDateString(tomorrow);
  const d2 = toIsoDateString(dayAfter);

  return [
    {
      id: 1,
      reference_code: "LP-2041",
      service_id: 1,
      staff_id: 1,
      booking_date: d1,
      booking_time: "10:30 AM",
      client_name: "Mateo Alvarez",
      client_email: "mateo.alvarez@example.com",
      client_phone: "(323) 555-0148",
      notes: "Prefer scissors on top, low taper around ears.",
      subtotal_cents: 8500,
      booking_fee_cents: 250,
      total_cents: 8750,
      status: "confirmed",
      created_at: new Date().toISOString(),
      service_name: "Signature Cut",
      service_duration: 45,
      staff_name: "Julian",
      staff_role: "Founder",
    },
    {
      id: 2,
      reference_code: "LP-2042",
      service_id: 3,
      staff_id: 2,
      booking_date: d1,
      booking_time: "01:45 PM",
      client_name: "Devon Brooks",
      client_email: "devon.brooks@example.com",
      client_phone: "(213) 555-0183",
      notes: "Preparing for gallery opening Friday evening.",
      subtotal_cents: 13000,
      booking_fee_cents: 250,
      total_cents: 13250,
      status: "confirmed",
      created_at: new Date().toISOString(),
      service_name: "Full Ritual",
      service_duration: 75,
      staff_name: "Elena",
      staff_role: "Senior Lead",
    },
    {
      id: 3,
      reference_code: "LP-2043",
      service_id: 2,
      staff_id: 3,
      booking_date: d2,
      booking_time: "11:15 AM",
      client_name: "Soren Lindqvist",
      client_email: "soren.l@example.com",
      client_phone: "(310) 555-0129",
      notes: "Keep length on chin, crisp cheek line.",
      subtotal_cents: 5500,
      booking_fee_cents: 250,
      total_cents: 5750,
      status: "pending",
      created_at: new Date().toISOString(),
      service_name: "Beard Architecture",
      service_duration: 30,
      staff_name: "Marcus",
      staff_role: "Resident Barber",
    },
    {
      id: 4,
      reference_code: "LP-2044",
      service_id: 4,
      staff_id: 5,
      booking_date: d2,
      booking_time: "03:00 PM",
      client_name: "Camille Laurent",
      client_email: "camille.laurent@example.com",
      client_phone: "(323) 555-0177",
      notes: "",
      subtotal_cents: 5000,
      booking_fee_cents: 250,
      total_cents: 5250,
      status: "confirmed",
      created_at: new Date().toISOString(),
      service_name: "Hot Towel Shave",
      service_duration: 30,
      staff_name: "Oliver",
      staff_role: "Resident Barber",
    },
  ];
}
