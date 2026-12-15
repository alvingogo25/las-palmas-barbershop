import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createBooking, getBookedSlots, listStaff } from "@/lib/db";
import { getWeekdayKey } from "@/lib/format";

const bookingSchema = z.object({
  service_id: z.coerce.number().int().positive(),
  staff_id: z.union([z.coerce.number().int().min(0), z.literal("any")]).optional(),
  booking_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date."),
  booking_time: z.string().min(3, "Select a valid time slot."),
  client_name: z.string().trim().min(2, "Please enter your full name.").max(100),
  client_email: z.string().trim().email("Please enter a valid email address."),
  client_phone: z.string().trim().min(7, "Please enter a phone number.").max(30),
  notes: z.string().max(500).optional().default(""),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your booking details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    let resolvedStaffId =
      typeof data.staff_id === "number" && data.staff_id > 0
        ? data.staff_id
        : 0;

    if (resolvedStaffId === 0) {
      const weekday = getWeekdayKey(data.booking_date);
      const booked = getBookedSlots(data.booking_date);
      const busyIds = new Set(
        booked
          .filter((b) => b.booking_time === data.booking_time)
          .map((b) => b.staff_id)
      );
      const candidate = listStaff({ activeOnly: true }).find(
        (s) =>
          s.available_days
            .split(",")
            .map((d) => d.trim())
            .includes(weekday) && !busyIds.has(s.id)
      );
      if (!candidate) {
        return NextResponse.json(
          {
            error:
              "No barbers are available for that date and time. Please select another slot.",
          },
          { status: 409 }
        );
      }
      resolvedStaffId = candidate.id;
    }

    const result = createBooking({
      service_id: data.service_id,
      staff_id: resolvedStaffId,
      booking_date: data.booking_date,
      booking_time: data.booking_time,
      client_name: data.client_name,
      client_email: data.client_email,
      client_phone: data.client_phone,
      notes: data.notes,
    });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process booking request." },
      { status: 500 }
    );
  }
}
