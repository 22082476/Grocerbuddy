import { redirect } from "next/navigation";
import { readSession } from "@/utils/session";
import { SessionUser } from "@/types/session";
import RequesterClient from "./requesterClient";

const RequesterHome = async () => {
  const session = await readSession();
  if (!session) {
    redirect("/login?unauthorized=1");
  }
  if (session.role !== "Receiver") {
    redirect("/login?unauthorized=1");
  }

  return <RequesterClient session={session as SessionUser} />;
};

export default RequesterHome;
