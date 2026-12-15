import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { createStaff, listStaff } from "@/lib/db";

const staffSchema = z.object({
  name: z.string().trim().min(2).max(80),
  role: z.string().trim().min(2).max(80),
  bio: z.string().trim().min(8).max(800),
  specialties: z.string().trim().max(240).default(""),
  image_url: z.string().trim().min(1).default("/images/staff-julian.png"),
  layout_variant: z.enum(["hero", "lead", "standard"]).default("standard"),
  available_days: z.string().trim().min(3).max(60).default("Tue,Wed,Thu,Fri,Sat"),
  active: z.coerce.number().int().min(0).max(1).default(1),
  sort_order: z.coerce.number().int().min(0).max(999).default(10),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ staff: listStaff() });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = staffSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid staff profile.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const member = createStaff(parsed.data);
    revalidatePath("/");
    revalidatePath("/staff");
    revalidatePath("/booking");
    return NextResponse.json({ staff: member }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to add staff member." },
      { status: 500 }
    );
  }
}
