import { getGlobalContent } from "@/app/actions/content";
import { AboutContentForm } from "@/components/admin/about-content-form";

export const dynamic = "force-dynamic";

export default async function AdminAboutPage() {
  const about = await getGlobalContent("about");

  return <AboutContentForm initialData={about} />;
}
