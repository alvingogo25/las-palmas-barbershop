import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { createBooking, listBookings } from "@/lib/db";

const createBookingSchema = z.object({
  service_id: z.coerce.number().int().positive(),
  staff_id: z.coerce.number().int().positive(),
  booking_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  booking_time: z.string().min(3),
  client_name: z.string().trim().min(2).max(100),
  client_email: z.string().trim().email(),
  client_phone: z.string().trim().min(5).max(30),
  notes: z.string().max(500).optional().default(""),
});

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || undefined;
  const date = searchParams.get("date") || undefined;
  const staffIdParam = searchParams.get("staffId");
  const search = searchParams.get("search") || undefined;

  const bookings = listBookings({
    status,
    date,
    staffId: staffIdParam ? Number(staffIdParam) : undefined,
    search,
  });

  return NextResponse.json({ bookings });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid booking details.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const result = createBooking(parsed.data);
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }
    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create booking." },
      { status: 500 }
    );
  }
}
