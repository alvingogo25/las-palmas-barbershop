export interface SiteSettings {
  id: number;
  brand_name: string;
  brand_tagline: string;
  logo_url: string;
  emblem_url: string;
  monogram_url: string;
  walk_ins_enabled: number;
  walk_ins_badge: string;
  hero_headline_prefix: string;
  hero_headline_italic: string;
  hero_headline_suffix: string;
  hero_subheadline: string;
  hero_primary_cta: string;
  hero_secondary_cta: string;
  hero_image_url: string;
  ethos_eyebrow: string;
  ethos_heading: string;
  ethos_quote: string;
  ethos_body_1: string;
  ethos_body_2: string;
  ethos_caption: string;
  ethos_image_url: string;
  menu_eyebrow: string;
  menu_heading: string;
  staff_heading: string;
  staff_subheadline: string;
  staff_quote: string;
  booking_heading: string;
  booking_subheadline: string;
  booking_fee_cents: number;
  cancellation_policy: string;
  time_slots_json: string;
  location_eyebrow: string;
  location_heading: string;
  villa_heading: string;
  address_line_1: string;
  address_line_2: string;
  hours_primary_days: string;
  hours_primary_time: string;
  hours_secondary_days: string;
  hours_secondary_time: string;
  phone: string;
  email: string;
  instagram_url: string;
  directions_url: string;
  map_image_url: string;
  villa_image_url: string;
  footer_copyright: string;
  updated_at: string;
}

export interface ServiceItem {
  id: number;
  name: string;
  description: string;
  duration_minutes: number;
  price_cents: number;
  icon: string;
  featured_on_home: number;
  active: number;
  sort_order: number;
  created_at: string;
}

export type StaffLayoutVariant = "hero" | "lead" | "standard";

export interface StaffMember {
  id: number;
  name: string;
  role: string;
  bio: string;
  specialties: string;
  image_url: string;
  layout_variant: StaffLayoutVariant;
  available_days: string;
  active: number;
  sort_order: number;
  created_at: string;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show";

export interface BookingRecord {
  id: number;
  reference_code: string;
  service_id: number;
  staff_id: number;
  booking_date: string;
  booking_time: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  notes: string;
  subtotal_cents: number;
  booking_fee_cents: number;
  total_cents: number;
  status: BookingStatus;
  created_at: string;
  service_name?: string;
  service_duration?: number;
  staff_name?: string;
  staff_role?: string;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  created_at: string;
}
