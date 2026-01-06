import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/utils/session";

export async function POST(request: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || request.url;
  const response = NextResponse.redirect(new URL("/login", baseUrl));
  response.cookies.set(clearSessionCookie());
  return response;
}

https://localhost:80/login