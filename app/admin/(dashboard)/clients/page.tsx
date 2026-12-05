import { getGlobalContent } from "@/app/actions/content";
import { ClientsContentForm } from "@/components/admin/clients-content-form";

export const dynamic = "force-dynamic";

export default async function AdminClientsPage() {
  const clients = await getGlobalContent("clients");

  return <ClientsContentForm initialData={clients} />;
}
