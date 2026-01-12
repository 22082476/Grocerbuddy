import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/utils/session";

export async function POST(request: NextRequest) {
  // Prefer an explicit NEXT_PUBLIC_BASE_URL only in production; otherwise use the request origin
  const origin = process.env.NEXT_PUBLIC_BASE_URL && process.env.NODE_ENV === 'production'
    ? process.env.NEXT_PUBLIC_BASE_URL
    : request.nextUrl?.origin ?? request.url;

  const response = NextResponse.redirect(new URL('/login', origin));
  response.cookies.set(clearSessionCookie());
  return response;
}