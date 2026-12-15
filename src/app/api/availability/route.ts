import { NextRequest, NextResponse } from "next/server";
import { getBookedSlots, getSiteSettings, listStaff } from "@/lib/db";
import { getWeekdayKey, parseTimeSlots } from "@/lib/format";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  const staffIdParam = searchParams.get("staffId");

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "Valid date (YYYY-MM-DD) is required." },
      { status: 400 }
    );
  }

  const settings = getSiteSettings();
  const allSlots = parseTimeSlots(settings.time_slots_json);
  const activeStaff = listStaff({ activeOnly: true });
  const weekday = getWeekdayKey(date);

  const staffId =
    staffIdParam && staffIdParam !== "any" ? Number(staffIdParam) : undefined;

  const booked = getBookedSlots(date, staffId);

  if (staffId) {
    const barber = activeStaff.find((s) => s.id === staffId);
    if (!barber) {
      return NextResponse.json({ error: "Barber not found." }, { status: 404 });
    }
    const worksToday = barber.available_days
      .split(",")
      .map((d) => d.trim())
      .includes(weekday);

    const bookedTimes = new Set(booked.map((b) => b.booking_time));
    const slots = allSlots.map((time) => ({
      time,
      available: worksToday && !bookedTimes.has(time),
      reason: !worksToday
        ? `${barber.name} is off on ${weekday}`
        : bookedTimes.has(time)
        ? "Booked"
        : undefined,
    }));

    return NextResponse.json({ date, weekday, staffId, slots });
  }

  // "Any available barber" mode
  const workingStaff = activeStaff.filter((s) =>
    s.available_days
      .split(",")
      .map((d) => d.trim())
      .includes(weekday)
  );

  const slots = allSlots.map((time) => {
    const busyStaffIds = new Set(
      booked.filter((b) => b.booking_time === time).map((b) => b.staff_id)
    );
    const freeBarbers = workingStaff.filter((s) => !busyStaffIds.has(s.id));
    return {
      time,
      available: freeBarbers.length > 0,
      availableCount: freeBarbers.length,
      reason:
        workingStaff.length === 0
          ? "Studio closed"
          : freeBarbers.length === 0
          ? "Fully booked"
          : undefined,
    };
  });

  return NextResponse.json({ date, weekday, staffId: null, slots });
}
