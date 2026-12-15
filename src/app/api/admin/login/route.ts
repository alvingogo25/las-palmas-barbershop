import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminByEmail } from "@/lib/db";
import { setAdminSessionCookie, verifyPassword } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const admin = getAdminByEmail(parsed.data.email);
    if (!admin || !verifyPassword(parsed.data.password, admin.password_hash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await setAdminSessionCookie({
      userId: admin.id,
      email: admin.email,
      name: admin.name,
    });

    return NextResponse.json({
      user: { id: admin.id, email: admin.email, name: admin.name },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
