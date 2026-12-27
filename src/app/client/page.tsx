import { redirect } from "next/navigation";
import { getServerClientSession } from "@/lib/auth";
import { ClientPortalClient } from "@/components/client/ClientPortalClient";

export const dynamic = "force-dynamic";

export default async function ClientPortalPage() {
  const session = await getServerClientSession();
  if (!session) {
    redirect("/client/login");
  }

  return (
    <div className="pt-28 pb-24">
      <ClientPortalClient initialSession={session} />
    </div>
  );
}
