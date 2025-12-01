import { ReactNode } from "react";
import { requireSession } from "@/lib/auth/server";
import { SessionProvider } from "@/contexts/SessionContext";

type Props = {
  children: ReactNode;
};

const ProfileLayout = async ({ children }: Props) => {
  const session = await requireSession();
  return <SessionProvider session={session}>{children}</SessionProvider>;
};

export default ProfileLayout;
