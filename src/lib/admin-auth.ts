import { NextResponse } from "next/server";
import { getSessionUser, type SessionUser } from "@/src/lib/auth";

export async function requireAdmin(): Promise<
  | { admin: SessionUser; errorResponse?: never }
  | { admin?: never; errorResponse: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  if (user.role !== "ADMIN") {
    return {
      errorResponse: NextResponse.json(
        { success: false, message: "Forbidden: Admin access required." },
        { status: 403 }
      ),
    };
  }

  return { admin: user };
}
