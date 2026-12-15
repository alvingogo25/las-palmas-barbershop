import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { deleteService, updateService } from "@/lib/db";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().min(4).max(400).optional(),
  duration_minutes: z.coerce.number().int().min(5).max(300).optional(),
  price_cents: z.coerce.number().int().min(0).max(500000).optional(),
  icon: z.string().trim().min(1).max(40).optional(),
  featured_on_home: z.coerce.number().int().min(0).max(1).optional(),
  active: z.coerce.number().int().min(0).max(1).optional(),
  sort_order: z.coerce.number().int().min(0).max(999).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const updated = updateService(numericId, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    revalidatePath("/");
    revalidatePath("/booking");
    return NextResponse.json({ service: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update service." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const res = deleteService(numericId);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 409 });
  }
  revalidatePath("/");
  revalidatePath("/booking");
  return NextResponse.json({ ok: true });
}
