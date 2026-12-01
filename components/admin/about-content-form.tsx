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
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { saveGlobalContent } from "@/app/actions/content";
import {
  AboutPageContent,
  defaultAboutContent,
  mergeAboutContent,
} from "@/lib/about-content";

const inputClass =
  "w-full px-4 py-2.5 bg-dark-900 border border-white/10 rounded-lg focus:outline-none focus:border-primary-500 text-white text-sm placeholder:text-slate-500";
const labelClass = "block text-xs font-medium text-slate-300 mb-1.5";

interface SectionCardProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function SectionCard({
  title,
  subtitle,
  defaultOpen = false,
  children,
}: SectionCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="glass rounded-xl border border-white/10 overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-white/[0.03] transition-colors"
      >
        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
        )}
      </button>
      {isOpen && (
        <div className="px-6 pb-6 pt-2 border-t border-white/10 space-y-4">
          {children}
        </div>
      )}
    </div>
  );
}

export function AboutContentForm({
  initialData,
}: {
  initialData: Record<string, unknown>;
}) {
  const router = useRouter();
  const [formData, setFormData] = useState<AboutPageContent>(() =>
    mergeAboutContent(initialData)
  );
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const updateField = <K extends keyof AboutPageContent>(
    key: K,
    value: AboutPageContent[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const updateListItem = <
    K extends
      | "expertiseCards"
      | "values"
      | "workforceStats"
      | "whyChooseCards"
      | "milestones"
      | "cultureCards"
      | "trustItems",
    Item extends AboutPageContent[K][number]
  >(
    listKey: K,
    index: number,
    patch: Partial<Item>
  ) => {
    setFormData((prev) => {
      const updated = [...prev[listKey]] as Item[];
      updated[index] = { ...updated[index], ...patch };
      return { ...prev, [listKey]: updated };
    });
  };

  const handleResetDefaults = () => {
    if (
      !window.confirm(
        "Reset all About page fields to the built-in default text? Click Save Changes afterwards to publish."
      )
    ) {
      return;
    }
    setFormData(defaultAboutContent);
    setStatus({
      type: "success",
      message: "Fields reset to defaults. Click Save Changes to publish.",
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    setStatus(null);

    try {
      await saveGlobalContent("about", formData);
      router.refresh();
      setStatus({
        type: "success",
        message: "About page content saved and published!",
      });
    } catch (error) {
      console.error(error);
      setStatus({
        type: "error",
        message: "Failed to save About page content. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-accent-400">
            About Page Content
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Edit sections on the public{" "}
            <code className="text-slate-300">/about</code> page without touching
            code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/about"
            target="_blank"
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 rounded-lg text-sm font-medium transition-colors"
          >
            <ExternalLink size={16} />
            View About Page
          </Link>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-lg text-sm font-medium transition-colors"
          >
            <RotateCcw size={16} />
            Reset Defaults
          </button>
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

      {/* 1. Company Story (Expanded by default) */}
      <SectionCard
        title="Company Story (From a Small Lab to Global Impact)"
        subtitle="Story heading, image, and main narrative paragraphs"
        defaultOpen
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Section Title</label>
            <input
              type="text"
              value={formData.storyTitle}
              onChange={(e) => updateField("storyTitle", e.target.value)}
              className={inputClass}
              placeholder="From a Small Lab to Global"
            />
          </div>
          <div>
            <label className={labelClass}>Highlighted Word</label>
            <input
              type="text"
              value={formData.storyHighlightedWord}
              onChange={(e) =>
                updateField("storyHighlightedWord", e.target.value)
              }
              className={inputClass}
              placeholder="Impact"
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Story Image URL</label>
          <input
            type="text"
            value={formData.storyImage}
            onChange={(e) => updateField("storyImage", e.target.value)}
            className={inputClass}
            placeholder="/images/about-team-latest.png"
          />
        </div>

        <div>
          <label className={labelClass}>
            Story Paragraphs (separate paragraphs with a blank line)
          </label>
          <textarea
            rows={7}
            value={formData.storyContent}
            onChange={(e) => updateField("storyContent", e.target.value)}
            className={`${inputClass} resize-y leading-relaxed`}
          />
        </div>
      </SectionCard>

      {/* 2. Mission & Vision (Expanded by default) */}
      <SectionCard
        title="Our Mission & Our Vision"
        subtitle="Mission and vision cards shown below the company story"
        defaultOpen
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3 p-4 rounded-lg bg-white/[0.02] border border-white/10">
            <div>
              <label className={labelClass}>Mission Heading</label>
              <input
                type="text"
                value={formData.missionTitle}
                onChange={(e) => updateField("missionTitle", e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Mission Statement</label>
              <textarea
                rows={4}
                value={formData.missionDescription}
                onChange={(e) =>
                  updateField("missionDescription", e.target.value)
                }
                className={`${inputClass} resize-y`}
              />
            </div>
          </div>

          <div className="space-y-3 p-4 rounded-lg bg-white/[0.02] border border-white/10">
            <div>
              <label className={labelClass}>Vision Heading</label>
              <input
                type="text"
                value={formData.visionTitle}
                onChange={(e) => updateField("visionTitle", e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Vision Statement</label>
              <textarea
                rows={4}
                value={formData.visionDescription}
                onChange={(e) =>
                  updateField("visionDescription", e.target.value)
                }
                className={`${inputClass} resize-y`}
              />
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 3. Hero Banner */}
      <SectionCard
        title="Hero Banner"
        subtitle="Top headline, intro description, and CTA buttons"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Hero Headline</label>
            <input
              type="text"
              value={formData.heroHeadline}
              onChange={(e) => updateField("heroHeadline", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Highlighted Text</label>
            <input
              type="text"
              value={formData.heroHighlightedText}
              onChange={(e) =>
                updateField("heroHighlightedText", e.target.value)
              }
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Hero Description</label>
          <textarea
            rows={3}
            value={formData.heroDescription}
            onChange={(e) => updateField("heroDescription", e.target.value)}
            className={`${inputClass} resize-y`}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Primary Button Label</label>
            <input
              type="text"
              value={formData.heroPrimaryCtaLabel}
              onChange={(e) =>
                updateField("heroPrimaryCtaLabel", e.target.value)
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Primary Button Link</label>
            <input
              type="text"
              value={formData.heroPrimaryCtaHref}
              onChange={(e) =>
                updateField("heroPrimaryCtaHref", e.target.value)
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Secondary Button Label</label>
            <input
              type="text"
              value={formData.heroSecondaryCtaLabel}
              onChange={(e) =>
                updateField("heroSecondaryCtaLabel", e.target.value)
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Secondary Button Link</label>
            <input
              type="text"
              value={formData.heroSecondaryCtaHref}
              onChange={(e) =>
                updateField("heroSecondaryCtaHref", e.target.value)
              }
              className={inputClass}
            />
          </div>
        </div>
      </SectionCard>

      {/* 4. Core Expertise */}
      <SectionCard
        title="Our Core AI Data Expertise"
        subtitle="Intro summary and capability cards"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Title</label>
            <input
              type="text"
              value={formData.expertiseTitle}
              onChange={(e) => updateField("expertiseTitle", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Highlighted Word</label>
            <input
              type="text"
              value={formData.expertiseHighlightedWord}
              onChange={(e) =>
                updateField("expertiseHighlightedWord", e.target.value)
              }
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Section Intro</label>
          <textarea
            rows={3}
            value={formData.expertiseIntro}
            onChange={(e) => updateField("expertiseIntro", e.target.value)}
            className={`${inputClass} resize-y`}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formData.expertiseCards.map((card, idx) => (
            <div
              key={idx}
              className="p-4 rounded-lg bg-white/[0.02] border border-white/10 space-y-3"
            >
              <div>
                <label className={labelClass}>Card {idx + 1} Title</label>
                <input
                  type="text"
                  value={card.title}
                  onChange={(e) =>
                    updateListItem("expertiseCards", idx, {
                      title: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Card {idx + 1} Description</label>
                <textarea
                  rows={4}
                  value={card.description}
                  onChange={(e) =>
                    updateListItem("expertiseCards", idx, {
                      description: e.target.value,
                    })
                  }
                  className={`${inputClass} resize-y`}
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 5. Values */}
      <SectionCard
        title="The Values That Drive Us"
        subtitle="Core company values cards"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Title</label>
            <input
              type="text"
              value={formData.valuesTitle}
              onChange={(e) => updateField("valuesTitle", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Highlighted Word</label>
            <input
              type="text"
              value={formData.valuesHighlightedWord}
              onChange={(e) =>
                updateField("valuesHighlightedWord", e.target.value)
              }
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formData.values.map((val, idx) => (
            <div
              key={idx}
              className="p-4 rounded-lg bg-white/[0.02] border border-white/10 space-y-3"
            >
              <div>
                <label className={labelClass}>Value Title</label>
                <input
                  type="text"
                  value={val.title}
                  onChange={(e) =>
                    updateListItem("values", idx, { title: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={2}
                  value={val.description}
                  onChange={(e) =>
                    updateListItem("values", idx, {
                      description: e.target.value,
                    })
                  }
                  className={`${inputClass} resize-y`}
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 6. Leadership Team Section Header */}
      <SectionCard
        title="Leadership Team Section Header"
        subtitle="Heading and subtitle above team member cards"
      >
        <div className="flex items-center justify-between p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs text-slate-300">
          <span>
            Individual team member names, roles, bios, and photos are managed in
            the Team section.
          </span>
          <Link
            href="/admin/team"
            className="inline-flex items-center gap-1.5 text-primary-400 hover:text-primary-300 font-medium shrink-0 ml-4"
          >
            <Users size={14} />
            Manage Team Members
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Title</label>
            <input
              type="text"
              value={formData.teamTitle}
              onChange={(e) => updateField("teamTitle", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Highlighted Word</label>
            <input
              type="text"
              value={formData.teamHighlightedWord}
              onChange={(e) =>
                updateField("teamHighlightedWord", e.target.value)
              }
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Subtitle</label>
          <textarea
            rows={2}
            value={formData.teamDescription}
            onChange={(e) => updateField("teamDescription", e.target.value)}
            className={`${inputClass} resize-y`}
          />
        </div>
      </SectionCard>

      {/* 7. Global Workforce */}
      <SectionCard
        title="A Truly Global Workforce"
        subtitle="Workforce summary and headline metrics"
      >
        <div>
          <label className={labelClass}>Heading</label>
          <input
            type="text"
            value={formData.workforceTitle}
            onChange={(e) => updateField("workforceTitle", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Description</label>
          <textarea
            rows={2}
            value={formData.workforceDescription}
            onChange={(e) =>
              updateField("workforceDescription", e.target.value)
            }
            className={`${inputClass} resize-y`}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {formData.workforceStats.map((stat, idx) => (
            <div
              key={idx}
              className="p-4 rounded-lg bg-white/[0.02] border border-white/10 space-y-3"
            >
              <div>
                <label className={labelClass}>Stat {idx + 1} Value</label>
                <input
                  type="text"
                  value={stat.value}
                  onChange={(e) =>
                    updateListItem("workforceStats", idx, {
                      value: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Stat {idx + 1} Label</label>
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) =>
                    updateListItem("workforceStats", idx, {
                      label: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 8. Why Enterprises Choose Loopernode */}
      <SectionCard
        title="Why Enterprises Choose Loopernode"
        subtitle="4-column enterprise value propositions"
      >
        <div>
          <label className={labelClass}>Heading</label>
          <input
            type="text"
            value={formData.whyChooseTitle}
            onChange={(e) => updateField("whyChooseTitle", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Description</label>
          <textarea
            rows={2}
            value={formData.whyChooseDescription}
            onChange={(e) =>
              updateField("whyChooseDescription", e.target.value)
            }
            className={`${inputClass} resize-y`}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formData.whyChooseCards.map((card, idx) => (
            <div
              key={idx}
              className="p-4 rounded-lg bg-white/[0.02] border border-white/10 space-y-3"
            >
              <div>
                <label className={labelClass}>Card Title</label>
                <input
                  type="text"
                  value={card.title}
                  onChange={(e) =>
                    updateListItem("whyChooseCards", idx, {
                      title: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={2}
                  value={card.description}
                  onChange={(e) =>
                    updateListItem("whyChooseCards", idx, {
                      description: e.target.value,
                    })
                  }
                  className={`${inputClass} resize-y`}
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 9. Timeline Milestones */}
      <SectionCard
        title="Timeline (A Decade of Innovation)"
        subtitle="Company milestones by year"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Title</label>
            <input
              type="text"
              value={formData.timelineTitle}
              onChange={(e) => updateField("timelineTitle", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Highlighted Word</label>
            <input
              type="text"
              value={formData.timelineHighlightedWord}
              onChange={(e) =>
                updateField("timelineHighlightedWord", e.target.value)
              }
              className={inputClass}
            />
          </div>
        </div>
        <div className="space-y-3">
          {formData.milestones.map((m, idx) => (
            <div
              key={idx}
              className="p-4 rounded-lg bg-white/[0.02] border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
            >
              <div className="md:col-span-2">
                <label className={labelClass}>Year</label>
                <input
                  type="text"
                  value={m.year}
                  onChange={(e) =>
                    updateListItem("milestones", idx, { year: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-4">
                <label className={labelClass}>Milestone Title</label>
                <input
                  type="text"
                  value={m.title}
                  onChange={(e) =>
                    updateListItem("milestones", idx, { title: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-5">
                <label className={labelClass}>Description</label>
                <textarea
                  rows={2}
                  value={m.description}
                  onChange={(e) =>
                    updateListItem("milestones", idx, {
                      description: e.target.value,
                    })
                  }
                  className={`${inputClass} resize-y`}
                />
              </div>
              <div className="md:col-span-1 flex justify-end pt-6">
                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      "milestones",
                      formData.milestones.filter((_, i) => i !== idx)
                    )
                  }
                  className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                  title="Remove milestone"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateField("milestones", [
                ...formData.milestones,
                { year: "", title: "", description: "" },
              ])
            }
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-primary-400 hover:text-primary-300 bg-primary-500/10 border border-primary-500/20 rounded-lg transition-colors"
          >
            <Plus size={14} />
            Add Milestone
          </button>
        </div>
      </SectionCard>

      {/* 10. Corporate Culture */}
      <SectionCard
        title="Our Corporate Culture"
        subtitle="3 culture pillars"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Title</label>
            <input
              type="text"
              value={formData.cultureTitle}
              onChange={(e) => updateField("cultureTitle", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Highlighted Word</label>
            <input
              type="text"
              value={formData.cultureHighlightedWord}
              onChange={(e) =>
                updateField("cultureHighlightedWord", e.target.value)
              }
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {formData.cultureCards.map((card, idx) => (
            <div
              key={idx}
              className="p-4 rounded-lg bg-white/[0.02] border border-white/10 space-y-3"
            >
              <div>
                <label className={labelClass}>Pillar Title</label>
                <input
                  type="text"
                  value={card.title}
                  onChange={(e) =>
                    updateListItem("cultureCards", idx, {
                      title: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={4}
                  value={card.description}
                  onChange={(e) =>
                    updateListItem("cultureCards", idx, {
                      description: e.target.value,
                    })
                  }
                  className={`${inputClass} resize-y`}
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 11. Why Industry Leaders Trust Us */}
      <SectionCard
        title="Why Industry Leaders Trust Us"
        subtitle="Trust summary and 4 highlight blocks"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Title</label>
            <input
              type="text"
              value={formData.trustTitle}
              onChange={(e) => updateField("trustTitle", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Highlighted Word</label>
            <input
              type="text"
              value={formData.trustHighlightedWord}
              onChange={(e) =>
                updateField("trustHighlightedWord", e.target.value)
              }
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Description</label>
          <textarea
            rows={3}
            value={formData.trustDescription}
            onChange={(e) => updateField("trustDescription", e.target.value)}
            className={`${inputClass} resize-y`}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formData.trustItems.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-lg bg-white/[0.02] border border-white/10 space-y-3"
            >
              <div>
                <label className={labelClass}>Item Title</label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) =>
                    updateListItem("trustItems", idx, { title: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) =>
                    updateListItem("trustItems", idx, {
                      description: e.target.value,
                    })
                  }
                  className={`${inputClass} resize-y`}
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 12. Bottom CTA Banner */}
      <SectionCard
        title="Bottom Call-to-Action Banner"
        subtitle="Closing banner at the bottom of the About page"
      >
        <div>
          <label className={labelClass}>Headline</label>
          <input
            type="text"
            value={formData.ctaHeadline}
            onChange={(e) => updateField("ctaHeadline", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Description</label>
          <textarea
            rows={2}
            value={formData.ctaDescription}
            onChange={(e) => updateField("ctaDescription", e.target.value)}
            className={`${inputClass} resize-y`}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Primary CTA Label</label>
            <input
              type="text"
              value={formData.ctaPrimaryLabel}
              onChange={(e) => updateField("ctaPrimaryLabel", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Primary CTA Link</label>
            <input
              type="text"
              value={formData.ctaPrimaryHref}
              onChange={(e) => updateField("ctaPrimaryHref", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Secondary CTA Label</label>
            <input
              type="text"
              value={formData.ctaSecondaryLabel}
              onChange={(e) =>
                updateField("ctaSecondaryLabel", e.target.value)
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Secondary CTA Link</label>
            <input
              type="text"
              value={formData.ctaSecondaryHref}
              onChange={(e) => updateField("ctaSecondaryHref", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </SectionCard>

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
