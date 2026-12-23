import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import {
  verifyPassword,
  setSessionCookie,
  isProfileComplete,
} from "@/src/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    const userRecord = await prisma.user.findUnique({
      where: { email },
    });

    if (!userRecord) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, userRecord.password);
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    await setSessionCookie(userRecord.id);

    const safeUser = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role,
      phone: userRecord.phone,
      address: userRecord.address,
      city: userRecord.city,
      postalCode: userRecord.postalCode,
      createdAt: userRecord.createdAt,
    };

    return NextResponse.json({
      success: true,
      message: "Signed in successfully.",
      data: {
        user: safeUser,
        isProfileComplete: isProfileComplete(safeUser),
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to sign in." },
      { status: 500 }
    );
  }
}
