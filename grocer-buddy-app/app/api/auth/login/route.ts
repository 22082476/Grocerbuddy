import { NextRequest, NextResponse } from "next/server";
import { buildApiUrl } from "@/config/api";
import { encodeSession, sessionCookieOptions } from "@/utils/session";
import { SessionUser } from "@/types/session";
import { fetchUserById, fetchUserProfile, LoginResponse } from "@/services/userApi";

type LoginPayload = {
  Email: string;
  Password: string;
};

type LoginResult = LoginResponse;

export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<LoginPayload>;
  const email = body.Email?.trim() ?? "";
  const password = body.Password ?? "";

  if (!email || !password) {
    return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
  }

  let backendResponse: Response;
  try {
    backendResponse = await fetch(buildApiUrl("/api/User/login"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ Email: email, Password: password }),
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Unable to reach login service. Please try again." },
      { status: 503 },
    );
  }

  if (backendResponse.status === 401) {
    return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
  }

  if (!backendResponse.ok) {
    return NextResponse.json({ message: "Unable to login right now." }, { status: 500 });
  }

  const payload = (await backendResponse.json()) as Partial<LoginResult>;
  const sessionUser: SessionUser = {
    id: payload.id ?? (payload as any).Id ?? 0,
    firstName: payload.firstName ?? (payload as any).FirstName ?? "",
    lastName: payload.lastName ?? (payload as any).LastName ?? "",
    email: payload.email ?? (payload as any).Email ?? email,
    role: payload.role ?? (payload as any).Role ?? "Receiver",
  };

  if (!sessionUser.id) {
    return NextResponse.json({ message: "Invalid login response." }, { status: 500 });
  }

  if (sessionUser.id) {
    const [profileResult, userResult] = await Promise.allSettled([
      fetchUserProfile(sessionUser.id),
      fetchUserById(sessionUser.id),
    ]);

    if (profileResult.status === "fulfilled" && profileResult.value) {
      const profile = profileResult.value;
      sessionUser.profile = {
        displayName: profile.displayName,
        townModelId: profile.townModelId,
        townName: profile.townName,
      };
    }

    if (userResult.status === "fulfilled") {
      const user = userResult.value;
      sessionUser.address = {
        addressLine1: user.addressLine1,
        addressLine2: user.addressLine2,
        city: user.city,
        province: user.province,
        postalCode: user.postalCode,
      };
    }
  }

  const sessionValue = encodeSession(sessionUser);

  const response = NextResponse.json({ user: sessionUser });
  response.cookies.set({
    ...sessionCookieOptions,
    value: sessionValue,
  });

  return response;
}
