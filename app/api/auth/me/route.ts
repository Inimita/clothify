import { NextResponse } from "next/server";
import { getSessionUser, isProfileComplete } from "@/src/lib/auth";

export async function GET() {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({
      success: true,
      data: {
        user: null,
        isProfileComplete: false,
      },
    });
  }

  return NextResponse.json({
    success: true,
    data: {
      user,
      isProfileComplete: isProfileComplete(user),
    },
  });
}
