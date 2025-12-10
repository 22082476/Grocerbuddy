import "server-only";

import { redirect } from "next/navigation";
import { readSession } from "@/utils/session";
import { SessionUser } from "@/types/session";
import { fetchUserProfile } from "@/services/userApi";

const unauthorizedRedirect = "/login?unauthorized=1";

export const requireSession = async (): Promise<SessionUser> => {
  const session = await readSession();
  if (!session) {
    redirect(unauthorizedRedirect);
  }

   if (!session.profile) {
    try {
      const profile = await fetchUserProfile(session.id);
      if (profile) {
        session.profile = {
          displayName: profile.displayName,
          townModelId: profile.townModelId,
          townName: profile.townName,
        };
      }
    } catch {
    }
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
