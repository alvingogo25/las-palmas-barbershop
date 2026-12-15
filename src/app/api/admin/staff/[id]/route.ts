import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { deleteStaff, updateStaff } from "@/lib/db";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  role: z.string().trim().min(2).max(80).optional(),
  bio: z.string().trim().min(8).max(800).optional(),
  specialties: z.string().trim().max(240).optional(),
  image_url: z.string().trim().min(1).optional(),
  layout_variant: z.enum(["hero", "lead", "standard"]).optional(),
  available_days: z.string().trim().min(3).max(60).optional(),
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
    const updated = updateStaff(numericId, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Staff member not found." }, { status: 404 });
    }
    revalidatePath("/");
    revalidatePath("/staff");
    revalidatePath("/booking");
    return NextResponse.json({ staff: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update staff member." },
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

  const res = deleteStaff(numericId);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 409 });
  }
  revalidatePath("/");
  revalidatePath("/staff");
  revalidatePath("/booking");
  return NextResponse.json({ ok: true });
}
