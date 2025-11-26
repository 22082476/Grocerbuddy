import { ReactNode } from "react";
import { requireRole } from "@/lib/auth/server";
import { SessionProvider } from "@/contexts/SessionContext";
import { GrocerBuddyProvider } from "@/contexts/GrocerBuddyContext/GrocerBuddyContext";

type Props = {
  children: ReactNode;
};

const RequesterLayout = async ({ children }: Props) => {
  const session = await requireRole("Receiver");
  return (
    <SessionProvider session={session}>
      <GrocerBuddyProvider>{children}</GrocerBuddyProvider>
    </SessionProvider>
  );
};

export default RequesterLayout;
