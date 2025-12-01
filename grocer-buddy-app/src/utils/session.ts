import "server-only";
import { cookies as nextCookies } from "next/headers";
import { SessionUser } from "@/types/session";

export const SESSION_COOKIE_NAME = "gb_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export const encodeSession = (user: SessionUser): string => {
  const payload = JSON.stringify(user);
  return Buffer.from(payload, "utf8").toString("base64url");
};

export const decodeSession = (value: string | undefined): SessionUser | null => {
  if (!value) return null;
  try {
    const json = Buffer.from(value, "base64url").toString("utf8");
    const parsed = JSON.parse(json) as SessionUser;
    const hasValidRole = parsed?.role === "Receiver" || parsed?.role === "Supplier";
    if (!parsed?.email || !hasValidRole || typeof parsed?.id !== "number" || parsed.id <= 0) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const readSession = async (): Promise<SessionUser | null> => {
  const cookieStore = await nextCookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return decodeSession(raw);
};

export const clearSessionCookie = () => ({
  ...sessionCookieOptions,
  value: "",
  maxAge: 0,
});

export const sessionCookieOptions = {
  name: SESSION_COOKIE_NAME,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS,
};
