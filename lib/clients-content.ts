export interface ClientItem {
  name: string;
  logo: string;
  website?: string;
}

export interface ClientsSectionContent {
  title: string;
  highlightedWord: string;
  description: string;
  clients: ClientItem[];
}

export const defaultClientsContent: ClientsSectionContent = {
  title: "Our",
  highlightedWord: "Clients",
  description:
    "Partnering with forward-thinking AI laboratories and enterprise organizations worldwide.",
  clients: [
    { name: "Meridian Autonomics", logo: "", website: "" },
    { name: "HealthBridge AI", logo: "", website: "" },
    { name: "Quantum Commerce", logo: "", website: "" },
    { name: "Nexus Robotics", logo: "", website: "" },
  ],
};

export function parseClientLogoUrl(url?: string | null): string {
  if (!url || typeof url !== "string") return "";

  const trimmed = url.trim();
  if (!trimmed) return "";

  if (
    /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(
      trimmed
    )
  ) {
    return trimmed;
  }

  if (trimmed.includes("drive.google.com/file/d/")) {
    const match = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return `https://drive.google.com/uc?export=view&id=${match[1]}`;
    }
  }

  if (
    !trimmed.startsWith("http://") &&
    !trimmed.startsWith("https://") &&
    !trimmed.startsWith("/")
  ) {
    return "";
  }

  return trimmed;
}

export function mergeClientsContent(
  raw: Record<string, unknown> | null | undefined
): ClientsSectionContent {
  if (!raw || typeof raw !== "object") {
    return defaultClientsContent;
  }

  const pickString = (
    key: "title" | "highlightedWord" | "description"
  ): string => {
    const value = raw[key];
    return typeof value === "string" && value.trim().length > 0
      ? value
      : defaultClientsContent[key];
  };

  const hasSavedClients = Array.isArray(raw.clients);
  const clients: ClientItem[] = hasSavedClients
    ? (raw.clients as unknown[])
        .filter(
          (item): item is Record<string, unknown> =>
            Boolean(item) && typeof item === "object"
        )
        .map((item) => ({
          name: typeof item.name === "string" ? item.name.trim() : "",
          logo: typeof item.logo === "string" ? item.logo.trim() : "",
          website: typeof item.website === "string" ? item.website.trim() : "",
        }))
        .filter((item) => item.name.length > 0 || item.logo.length > 0)
    : defaultClientsContent.clients;

  return {
    title: pickString("title"),
    highlightedWord: pickString("highlightedWord"),
    description: pickString("description"),
    clients,
  };
}
