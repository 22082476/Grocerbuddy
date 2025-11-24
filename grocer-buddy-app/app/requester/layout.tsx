import { ReactNode } from "react";
import { requireRole } from "@/lib/auth/server";
import { SessionProvider } from "@/contexts/SessionContext";

type Props = {
  children: ReactNode;
};

const RequesterLayout = async ({ children }: Props) => {
  const session = await requireRole("Receiver");
  return <SessionProvider session={session}>{children}</SessionProvider>;
};

export default RequesterLayout;
