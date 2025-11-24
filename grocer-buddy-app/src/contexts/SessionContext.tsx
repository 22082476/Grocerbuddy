'use client';

import React, { createContext, useContext } from "react";
import { SessionUser } from "@/types/session";

const SessionContext = createContext<SessionUser | null>(null);

type ProviderProps = {
  session: SessionUser;
  children: React.ReactNode;
};

export const SessionProvider: React.FC<ProviderProps> = ({ session, children }) => {
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
};

export const useSession = (): SessionUser => {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return value;
};
