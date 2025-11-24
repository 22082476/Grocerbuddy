import { ReactNode } from "react";
import { requireRole } from "@/lib/auth/server";
import { SessionProvider } from "@/contexts/SessionContext";

type Props = {
  children: ReactNode;
};

const SupplierLayout = async ({ children }: Props) => {
  const session = await requireRole("Supplier");
  return <SessionProvider session={session}>{children}</SessionProvider>;
};

export default SupplierLayout;
