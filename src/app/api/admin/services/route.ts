import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { createService, listServices } from "@/lib/db";

const serviceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().min(4).max(400),
  duration_minutes: z.coerce.number().int().min(5).max(300),
  price_cents: z.coerce.number().int().min(0).max(500000),
  icon: z.string().trim().min(1).max(40).default("content_cut"),
  featured_on_home: z.coerce.number().int().min(0).max(1).default(1),
  active: z.coerce.number().int().min(0).max(1).default(1),
  sort_order: z.coerce.number().int().min(0).max(999).default(10),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ services: listServices() });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid service details.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const service = createService(parsed.data);
    revalidatePath("/");
    revalidatePath("/booking");
    return NextResponse.json({ service }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create service." },
      { status: 500 }
    );
  }
}
