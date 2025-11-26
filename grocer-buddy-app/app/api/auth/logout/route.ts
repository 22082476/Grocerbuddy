import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/utils/session";

export async function POST(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", request.url));
  response.cookies.set(clearSessionCookie());
  return response;
}
