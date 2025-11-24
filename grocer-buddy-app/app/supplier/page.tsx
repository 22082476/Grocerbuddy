import SupplierPageClient from "./SupplierPageClient";
import { requireRole } from "@/lib/auth/server";

const SupplierHome = async () => {
  const session = await requireRole("Supplier");
  return <SupplierPageClient session={session} />;
};

export default SupplierHome;
