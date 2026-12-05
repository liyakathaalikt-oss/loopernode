"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Building2,
  Upload,
} from "lucide-react";
import { saveGlobalContent } from "@/app/actions/content";
import {
  ClientItem,
  ClientsSectionContent,
  mergeClientsContent,
  parseClientLogoUrl,
} from "@/lib/clients-content";

const inputClass =
  "w-full px-4 py-2.5 bg-dark-900 border border-white/10 rounded-lg focus:outline-none focus:border-primary-500 text-white text-sm placeholder:text-slate-500";
const labelClass = "block text-xs font-medium text-slate-300 mb-1.5";

const MAX_SVG_BYTES = 150 * 1024;
const MAX_LOGO_WIDTH = 400;
const MAX_LOGO_HEIGHT = 200;

async function readLogoAsDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file (PNG, JPG, WebP, or SVG).");
  }

  if (file.type === "image/svg+xml") {
    if (file.size > MAX_SVG_BYTES) {
      throw new Error("SVG logo must be under 150 KB.");
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Failed to read SVG file."));
      reader.readAsDataURL(file);
    });
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Could not load selected image."));
      image.src = objectUrl;
    });

    const scale = Math.min(
      1,
      MAX_LOGO_WIDTH / img.width,
      MAX_LOGO_HEIGHT / img.height
    );
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not initialize image processor.");
    ctx.drawImage(img, 0, 0, width, height);

    const outputType =
      file.type === "image/jpeg" || file.type === "image/jpg"
        ? "image/jpeg"
        : "image/png";
    return canvas.toDataURL(outputType, 0.9);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function LogoUrlInput({
  label,
  value,
  placeholder,
  onChange,
  onUploadFile,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onUploadFile: (file: File | undefined) => void;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
          placeholder={placeholder}
        />
        <label className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 rounded-lg text-xs font-medium cursor-pointer transition-colors">
          <Upload size={14} />
          Upload
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              onUploadFile(file);
            }}
          />
        </label>
      </div>
    </div>
  );
}

export function ClientsContentForm({
  initialData,
}: {
  initialData: Record<string, unknown>;
}) {
  const router = useRouter();
  const [formData, setFormData] = useState<ClientsSectionContent>(() =>
    mergeClientsContent(initialData)
  );
  const [newClient, setNewClient] = useState<ClientItem>({
    name: "",
    logo: "",
    website: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleAddNewClient = () => {
    const trimmedName = newClient.name.trim();
    const trimmedLogo = newClient.logo.trim();
    const trimmedWebsite = (newClient.website || "").trim();

    if (!trimmedName && !trimmedLogo) {
      setStatus({
        type: "error",
        message: "Enter a client name or upload/paste a logo first.",
      });
      return;
    }

    setFormData((prev) => ({
      ...prev,
      clients: [
        ...prev.clients,
        { name: trimmedName, logo: trimmedLogo, website: trimmedWebsite },
      ],
    }));
    setNewClient({ name: "", logo: "", website: "" });
    setStatus({
      type: "success",
      message: `Added "${trimmedName || "New Client"}" to the list. Click Save Changes to publish.`,
    });
  };

  const updateClient = (index: number, patch: Partial<ClientItem>) => {
    setFormData((prev) => {
      const updated = [...prev.clients];
      updated[index] = { ...updated[index], ...patch };
      return { ...prev, clients: updated };
    });
  };

  const removeClient = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      clients: prev.clients.filter((_, i) => i !== index),
    }));
  };

  const moveClient = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= formData.clients.length) return;
    setFormData((prev) => {
      const updated = [...prev.clients];
      const [moved] = updated.splice(index, 1);
      updated.splice(targetIndex, 0, moved);
      return { ...prev, clients: updated };
    });
  };

  const handleLogoUpload = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void
  ) => {
    if (!file) return;
    setStatus(null);
    try {
      const dataUrl = await readLogoAsDataUrl(file);
      onDone(dataUrl);
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to process logo file.",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    setStatus(null);

    const pendingName = newClient.name.trim();
    const pendingLogo = newClient.logo.trim();
    const allClients =
      pendingName || pendingLogo
        ? [
            ...formData.clients,
            {
              name: pendingName,
              logo: pendingLogo,
              website: (newClient.website || "").trim(),
            },
          ]
        : formData.clients;

    const cleanedClients = allClients
      .map((c) => ({
        name: c.name.trim(),
        logo: c.logo.trim(),
        website: (c.website || "").trim(),
      }))
      .filter((c) => c.name.length > 0 || c.logo.length > 0);

    try {
      await saveGlobalContent("clients", {
        ...formData,
        clients: cleanedClients,
      });
      setFormData((prev) => ({ ...prev, clients: cleanedClients }));
      if (pendingName || pendingLogo) {
        setNewClient({ name: "", logo: "", website: "" });
      }
      router.refresh();
      setStatus({
        type: "success",
        message: "Our Clients section saved and published to the homepage!",
      });
    } catch (error) {
      console.error(error);
      setStatus({
        type: "error",
        message:
          "Failed to save clients. Please check your database connection and try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const newClientPreview = parseClientLogoUrl(newClient.logo);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-accent-400">
            Our Clients Section
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Add new clients or edit existing logos and names shown on the homepage below &ldquo;Trusted by Industry Leaders&rdquo;.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 rounded-lg text-sm font-medium transition-colors"
          >
            <ExternalLink size={16} />
            View Home Page
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-5 py-2 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50 text-sm"
          >
            {isSaving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            Save Changes
          </button>
        </div>
      </div>

      {status && (
        <div
          className={`p-3.5 rounded-lg border flex items-center gap-2.5 text-sm font-medium ${
            status.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-400"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          {status.message}
        </div>
      )}

      {/* Section Heading Settings */}
      <div className="glass p-6 rounded-xl border border-white/10 space-y-4">
        <h2 className="text-lg font-semibold text-white">Section Heading</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              className={inputClass}
              placeholder="Our"
            />
          </div>
          <div>
            <label className={labelClass}>Highlighted Word</label>
            <input
              type="text"
              value={formData.highlightedWord}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  highlightedWord: e.target.value,
                }))
              }
              className={inputClass}
              placeholder="Clients"
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Subtitle / Description</label>
          <textarea
            rows={2}
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, description: e.target.value }))
            }
            className={`${inputClass} resize-y`}
            placeholder="Partnering with forward-thinking AI laboratories and enterprise organizations worldwide."
          />
        </div>
      </div>

      {/* Add New Client Card */}
      <div className="glass p-6 rounded-xl border border-primary-500/30 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Add New Client</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Enter a client name, upload a logo file (or paste a logo URL), and click &ldquo;Add to Clients&rdquo;.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-1 flex items-center justify-center h-11 rounded-lg bg-dark-900 border border-white/10 p-1.5">
            {newClientPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={newClientPreview}
                alt="New logo preview"
                className="max-h-8 max-w-full object-contain"
              />
            ) : (
              <Building2 className="w-5 h-5 text-slate-500" />
            )}
          </div>

          <div className="lg:col-span-3">
            <label className={labelClass}>Client Name</label>
            <input
              type="text"
              value={newClient.name}
              onChange={(e) =>
                setNewClient((prev) => ({ ...prev, name: e.target.value }))
              }
              className={inputClass}
              placeholder="e.g. Acme Robotics"
            />
          </div>

          <div className="lg:col-span-4">
            <LogoUrlInput
              label="Logo URL or Upload Image"
              value={newClient.logo}
              placeholder="/images/clients/logo.png or https://..."
              onChange={(logo) =>
                setNewClient((prev) => ({ ...prev, logo }))
              }
              onUploadFile={(file) =>
                void handleLogoUpload(file, (dataUrl) =>
                  setNewClient((prev) => ({ ...prev, logo: dataUrl }))
                )
              }
            />
          </div>

          <div className="lg:col-span-2">
            <label className={labelClass}>Website (Optional)</label>
            <input
              type="text"
              value={newClient.website || ""}
              onChange={(e) =>
                setNewClient((prev) => ({ ...prev, website: e.target.value }))
              }
              className={inputClass}
              placeholder="https://..."
            />
          </div>

          <div className="lg:col-span-2">
            <button
              type="button"
              onClick={handleAddNewClient}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-500 rounded-lg transition-colors"
            >
              <Plus size={16} />
              Add to Clients
            </button>
          </div>
        </div>
      </div>

      {/* Existing Client Cards List */}
      <div className="glass p-6 rounded-xl border border-white/10 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Edit Clients ({formData.clients.length})
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Update client names, replace or upload logos, reorder cards, or delete clients, then click &ldquo;Save Changes&rdquo;.
          </p>
        </div>

        {formData.clients.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-white/15 text-center space-y-2">
            <Building2 className="w-9 h-9 text-slate-500 mx-auto" />
            <p className="text-sm text-slate-300 font-medium">
              No clients in the list yet.
            </p>
            <p className="text-xs text-slate-400">
              Use the &ldquo;Add New Client&rdquo; box above to add clients.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {formData.clients.map((client, idx) => {
              const previewLogo = parseClientLogoUrl(client.logo);
              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-white/[0.02] border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                >
                  {/* Preview */}
                  <div className="lg:col-span-2 flex items-center justify-center h-16 rounded-lg bg-dark-900 border border-white/10 p-2">
                    {previewLogo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewLogo}
                        alt={client.name || "Logo preview"}
                        className="max-h-12 max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-slate-500">No Logo</span>
                    )}
                  </div>

                  {/* Client Name */}
                  <div className="lg:col-span-3">
                    <label className={labelClass}>Client Name</label>
                    <input
                      type="text"
                      value={client.name}
                      onChange={(e) =>
                        updateClient(idx, { name: e.target.value })
                      }
                      className={inputClass}
                      placeholder="e.g. Acme AI"
                    />
                  </div>

                  {/* Logo URL + Upload */}
                  <div className="lg:col-span-4">
                    <LogoUrlInput
                      label="Logo URL or Upload"
                      value={client.logo}
                      placeholder="/images/clients/acme-logo.png"
                      onChange={(logo) => updateClient(idx, { logo })}
                      onUploadFile={(file) =>
                        void handleLogoUpload(file, (dataUrl) =>
                          updateClient(idx, { logo: dataUrl })
                        )
                      }
                    />
                  </div>

                  {/* Optional Website */}
                  <div className="lg:col-span-2">
                    <label className={labelClass}>Website (Optional)</label>
                    <input
                      type="text"
                      value={client.website || ""}
                      onChange={(e) =>
                        updateClient(idx, { website: e.target.value })
                      }
                      className={inputClass}
                      placeholder="https://..."
                    />
                  </div>

                  {/* Controls */}
                  <div className="lg:col-span-1 flex items-center justify-end gap-1 lg:pt-5">
                    <button
                      type="button"
                      onClick={() => moveClient(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                      title="Move up"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveClient(idx, 1)}
                      disabled={idx === formData.clients.length - 1}
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                      title="Move down"
                    >
                      <ArrowDown size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeClient(idx)}
                      className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
                      title="Remove client"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}
          Save Changes
        </button>
      </div>
    </form>
  );
}
