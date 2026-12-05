import React from "react";
import { SectionTitle } from "@/components/sections/section-title";
import {
  FadeUp,
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/motion-wrapper";
import {
  ClientsSectionContent,
  parseClientLogoUrl,
} from "@/lib/clients-content";

function getClientInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CL";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function ClientsSection({
  content,
}: {
  content: ClientsSectionContent;
}) {
  if (!content.clients || content.clients.length === 0) {
    return null;
  }

  return (
    <section className="py-20 md:py-28 container mx-auto px-4 border-b border-white/5">
      <FadeUp>
        <SectionTitle
          title={content.title}
          highlightedWord={content.highlightedWord}
          description={content.description}
          align="center"
        />
      </FadeUp>

      <StaggerContainer className="flex flex-wrap justify-center gap-6 mt-12">
        {content.clients.map((client, idx) => {
          const logoUrl = parseClientLogoUrl(client.logo);
          const safeWebsite =
            client.website &&
            (client.website.startsWith("https://") ||
              client.website.startsWith("http://"))
              ? client.website
              : "";

          const cardBody = (
            <div className="h-full p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/40 hover:bg-white/[0.08] transition-all duration-300 flex flex-col items-center justify-center text-center group">
              <div className="h-16 w-full flex items-center justify-center mb-4">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={client.name || "Client logo"}
                    className="max-h-14 max-w-[160px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border border-white/10 flex items-center justify-center text-lg font-bold text-indigo-300">
                    {getClientInitials(client.name)}
                  </div>
                )}
              </div>
              {client.name && (
                <p className="font-semibold text-slate-200 group-hover:text-white transition-colors text-sm md:text-base">
                  {client.name}
                </p>
              )}
            </div>
          );

          return (
            <StaggerItem
              key={`${client.name}-${idx}`}
              className="w-full sm:w-[calc(50%-0.75rem)] md:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.125rem)]"
            >
              {safeWebsite ? (
                <a
                  href={safeWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full"
                >
                  {cardBody}
                </a>
              ) : (
                cardBody
              )}
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </section>
  );
}
