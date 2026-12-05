import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getGlobalContent } from "@/app/actions/content";
import { GlobalContentForm } from "./global-form";

export const dynamic = "force-dynamic";

export default async function PagesManager() {
  const homepage = await getGlobalContent("homepage");
  const contact = await getGlobalContent("contact");
  const seo = await getGlobalContent("seo");

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-accent-400">
          Global Pages & Settings
        </h1>
        <p className="text-slate-400 mt-2">Manage static content across your website.</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="glass p-6 rounded-xl border border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-white">About Us Page</h2>
            <p className="text-sm text-slate-400 mt-1">
              Edit Company Story, Mission, Vision, Values, Workforce Stats, Timeline, Culture, and Trust sections in a structured form.
            </p>
          </div>
          <Link
            href="/admin/about"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-lg transition-colors text-sm"
          >
            Open About Page Editor
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="glass p-6 rounded-xl border border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-white">Homepage — Our Clients</h2>
            <p className="text-sm text-slate-400 mt-1">
              Manage client logos and client names shown below &ldquo;Trusted by Industry Leaders&rdquo;.
            </p>
          </div>
          <Link
            href="/admin/clients"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-lg transition-colors text-sm"
          >
            Open Clients Editor
            <ArrowRight size={16} />
          </Link>
        </div>

        <GlobalContentForm title="Homepage Configuration" contentKey="homepage" initialData={homepage} />
        <GlobalContentForm title="Contact Information" contentKey="contact" initialData={contact} />
        <GlobalContentForm title="Global SEO Defaults" contentKey="seo" initialData={seo} />
      </div>
    </div>
  );
}
