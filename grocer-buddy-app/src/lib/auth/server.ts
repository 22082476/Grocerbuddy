import "server-only";

import { redirect } from "next/navigation";
import { readSession } from "@/utils/session";
import { SessionUser } from "@/types/session";

const unauthorizedRedirect = "/login?unauthorized=1";

export const requireSession = async (): Promise<SessionUser> => {
  const session = await readSession();
  if (!session) {
    redirect(unauthorizedRedirect);
  }
  return session;
};

export const requireRole = async (role: SessionUser["role"]): Promise<SessionUser> => {
  const session = await requireSession();
  if (session.role !== role) {
    redirect(unauthorizedRedirect);
  }
  return session;
};
