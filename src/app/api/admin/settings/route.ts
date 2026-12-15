import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getSiteSettings, updateSiteSettings } from "@/lib/db";

const settingsSchema = z.object({
  brand_name: z.string().trim().min(1).max(80).optional(),
  brand_tagline: z.string().trim().min(1).max(120).optional(),
  logo_url: z.string().trim().min(1).optional(),
  emblem_url: z.string().trim().min(1).optional(),
  monogram_url: z.string().trim().min(1).optional(),
  walk_ins_enabled: z.coerce.number().int().min(0).max(1).optional(),
  walk_ins_badge: z.string().trim().max(80).optional(),
  hero_headline_prefix: z.string().trim().min(1).max(60).optional(),
  hero_headline_italic: z.string().trim().max(40).optional(),
  hero_headline_suffix: z.string().trim().max(60).optional(),
  hero_subheadline: z.string().trim().min(1).max(400).optional(),
  hero_primary_cta: z.string().trim().min(1).max(60).optional(),
  hero_secondary_cta: z.string().trim().min(1).max(60).optional(),
  hero_image_url: z.string().trim().min(1).optional(),
  ethos_eyebrow: z.string().trim().max(60).optional(),
  ethos_heading: z.string().trim().min(1).max(120).optional(),
  ethos_quote: z.string().trim().max(300).optional(),
  ethos_body_1: z.string().trim().max(800).optional(),
  ethos_body_2: z.string().trim().max(800).optional(),
  ethos_caption: z.string().trim().max(120).optional(),
  ethos_image_url: z.string().trim().min(1).optional(),
  menu_eyebrow: z.string().trim().max(60).optional(),
  menu_heading: z.string().trim().min(1).max(120).optional(),
  staff_heading: z.string().trim().min(1).max(120).optional(),
  staff_subheadline: z.string().trim().max(500).optional(),
  staff_quote: z.string().trim().max(300).optional(),
  booking_heading: z.string().trim().min(1).max(120).optional(),
  booking_subheadline: z.string().trim().max(400).optional(),
  booking_fee_cents: z.coerce.number().int().min(0).max(100000).optional(),
  cancellation_policy: z.string().trim().max(240).optional(),
  time_slots_json: z.string().min(2).optional(),
  location_eyebrow: z.string().trim().max(60).optional(),
  location_heading: z.string().trim().min(1).max(120).optional(),
  villa_heading: z.string().trim().min(1).max(120).optional(),
  address_line_1: z.string().trim().min(1).max(160).optional(),
  address_line_2: z.string().trim().min(1).max(160).optional(),
  hours_primary_days: z.string().trim().min(1).max(80).optional(),
  hours_primary_time: z.string().trim().min(1).max(80).optional(),
  hours_secondary_days: z.string().trim().max(80).optional(),
  hours_secondary_time: z.string().trim().max(80).optional(),
  phone: z.string().trim().min(1).max(40).optional(),
  email: z.string().trim().email().optional(),
  instagram_url: z.string().trim().max(240).optional(),
  directions_url: z.string().trim().max(400).optional(),
  map_image_url: z.string().trim().min(1).optional(),
  villa_image_url: z.string().trim().min(1).optional(),
  footer_copyright: z.string().trim().max(200).optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ settings: getSiteSettings() });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid site settings data.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = updateSiteSettings(parsed.data);
    revalidatePath("/");
    revalidatePath("/staff");
    revalidatePath("/booking");
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update site settings." },
      { status: 500 }
    );
  }
}
