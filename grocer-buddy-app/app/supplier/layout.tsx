import { ReactNode } from "react";
import { requireRole } from "@/lib/auth/server";
import { SessionProvider } from "@/contexts/SessionContext";
import { GrocerBuddyProvider } from "@/contexts/GrocerBuddyContext/GrocerBuddyContext";
import { SupplierProvider } from "@/contexts/SupplierContext/SupplierContext";

type Props = {
  children: ReactNode;
};

const SupplierLayout = async ({ children }: Props) => {
  const session = await requireRole("Supplier");
  return (
    <SessionProvider session={session}>
      <SupplierProvider>{children}</SupplierProvider>
    </SessionProvider>
  );
};

export default SupplierLayout;
