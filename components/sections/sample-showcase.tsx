'use client';

import React, { useState } from 'react';
import {
  Camera,
  Eye,
  MessageSquareCode,
  Mic,
  CheckCircle2,
  Sparkles,
  FileJson,
} from 'lucide-react';
import { SectionTitle } from '@/components/sections/section-title';
import { FadeUp } from '@/components/animations/motion-wrapper';
import { PilotRequestModal } from '@/components/ui/pilot-request-modal';
import { trackCtaClick } from '@/lib/analytics';
import { cn } from '@/lib/utils';

interface ModalitySample {
  id: string;
  tabLabel: string;
  title: string;
  serviceOption: string;
  summary: string;
  accuracySla: string;
  formats: string[];
  highlights: string[];
  visualTag: string;
  sampleJson: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SAMPLES: ModalitySample[] = [
  {
    id: 'egocentric',
    tabLabel: '4K Egocentric Video',
    title: 'Custom Egocentric Video & IMU Telemetry',
    serviceOption: 'OTS & Custom Egocentric Video',
    summary:
      'First-person 4K recordings with synchronized hand-object interaction labels, temporal action boundaries, and wrist/head IMU streams for Robotics & Physical AI.',
    accuracySla: '99.7% Temporal & Frame QA',
    formats: ['MP4 / WebM 4K', 'Synchronized IMU CSV', 'COCO / JSONL'],
    highlights: [
      'Real-world kitchen, warehouse, manufacturing & outdoor capture',
      'Synchronized 6-DoF accelerometer & gyroscope metadata',
      'Frame-accurate grasp, affordance & action-verb segmentation',
    ],
    visualTag: 'REC 4K • 60 FPS • IMU SYNC',
    icon: Camera,
    sampleJson: `{
  "clip_id": "ego_warehouse_0482",
  "resolution": "3840x2160",
  "fps": 60,
  "imu_hz": 200,
  "actions": [
    { "t_start": 1.42, "t_end": 3.18, "verb": "pick_up", "object": "cardboard_box", "hand": "bimanual" },
    { "t_start": 3.20, "t_end": 5.05, "verb": "place_on", "object": "conveyor_belt", "confidence": 0.99 }
  ]
}`,
  },
  {
    id: 'vision',
    tabLabel: 'Computer Vision',
    title: 'Pixel-Perfect Segmentation & 3D LiDAR',
    serviceOption: 'Data Labeling',
    summary:
      'Dense polygon segmentation, multi-object tracking, and 3D point cloud cuboids audited by multi-stage human-in-the-loop consensus.',
    accuracySla: '99.8% IoU Consensus QA',
    formats: ['COCO JSON', 'YOLO TXT', 'KITTI / OpenLABEL'],
    highlights: [
      'Sub-pixel polygons for autonomous driving, retail & medical imaging',
      'Consistent object ID tracking across occluded video frames',
      'HIPAA-compliant clean-room workflows for clinical datasets',
    ],
    visualTag: 'SEMANTIC MASK • 3D CUBOIDS',
    icon: Eye,
    sampleJson: `{
  "frame_id": "cam_front_00194",
  "annotations": [
    { "track_id": 14, "class": "pedestrian", "bbox_2d": [412, 188, 76, 194], "occlusion": "partial" },
    { "track_id": 19, "class": "delivery_bot", "cuboid_3d": { "x": 6.4, "y": -1.2, "z": 0.5 }, "yaw": 0.12 }
  ],
  "qa_status": "consensus_verified"
}`,
  },
  {
    id: 'rlhf',
    tabLabel: 'LLM & RLHF',
    title: 'Domain-Expert RLHF & Red-Teaming',
    serviceOption: 'AI Consultancy',
    summary:
      'Instruction tuning, side-by-side response preference ranking, and hallucination auditing performed by vetted engineers, clinicians, and linguists.',
    accuracySla: 'Multi-Rater Inter-Annotator Agreement',
    formats: ['JSONL / Parquet', 'ShareGPT Schema', 'OpenAI Evals'],
    highlights: [
      'Multi-turn reasoning & code generation evaluation rubrics',
      'Factuality, citation grounding & safety policy red-teaming',
      'Custom taxonomy design aligned to your model alignment goals',
    ],
    visualTag: 'RLHF RANKING • SAFETY EVAL',
    icon: MessageSquareCode,
    sampleJson: `{
  "prompt_id": "rlhf_code_772",
  "domain": "distributed_systems",
  "chosen_response": "A",
  "ratings": { "accuracy": 5, "safety": 5, "instruction_following": 5 },
  "rationale": "Response A handles idempotency keys and retry backoff correctly without hallucinating API flags."
}`,
  },
  {
    id: 'audio',
    tabLabel: 'Multilingual Audio',
    title: 'Speech Collection & Speaker Diarization',
    serviceOption: 'Data Collection',
    summary:
      'Studio and far-field multi-speaker audio capture across 30+ languages and regional accents with timestamped verbatim transcription.',
    accuracySla: '< 1.5% Word Error Rate (WER)',
    formats: ['WAV 48kHz / 24-bit', 'RTTM Diarization', 'TextGrid / JSON'],
    highlights: [
      'Native speakers across India, Europe, APAC & North America',
      'Background noise variations, telephony & conversational turns',
      'Custom wake-word, emotion & prosody tagging',
    ],
    visualTag: '48KHZ AUDIO • 30+ LANGUAGES',
    icon: Mic,
    sampleJson: `{
  "audio_id": "asr_multi_in_309",
  "language": "en-IN",
  "sample_rate": 48000,
  "segments": [
    { "speaker": "SPK_01", "start": 0.45, "end": 4.12, "text": "Confirming the delivery slot for tomorrow morning.", "snr_db": 28.4 }
  ]
}`,
  },
];

export function SampleShowcase() {
  const [activeId, setActiveId] = useState<string>(SAMPLES[0].id);
  const [pilotService, setPilotService] = useState<string | null>(null);

  const active = SAMPLES.find((s) => s.id === activeId) || SAMPLES[0];
  const ActiveIcon = active.icon;

  return (
    <section className="py-20 md:py-28 container mx-auto px-4 border-b border-white/5 relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent pointer-events-none" />

      <FadeUp>
        <SectionTitle
          eyebrow="Sample Deliverables"
          title="Inspect Our Training Data"
          highlightedWord="Quality"
          description="Explore real annotation schemas and request a complimentary 100-sample pilot tailored to your model pipeline."
          align="center"
        />
      </FadeUp>

      {/* Modality Selector Tabs */}
      <div className="flex flex-wrap justify-center gap-3 mt-10 mb-10 relative z-10">
        {SAMPLES.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveId(item.id);
                trackCtaClick(item.tabLabel, 'sample_showcase_tab');
              }}
              className={cn(
                'inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border transition-all duration-200',
                isActive
                  ? 'bg-indigo-600 border-indigo-400 text-white shadow-[0_0_20px_rgba(99,102,241,0.35)]'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon className="w-4 h-4" />
              {item.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Active Deliverable Preview Card */}
      <div className="max-w-6xl mx-auto rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-xl p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        {/* Left Details */}
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
            <ActiveIcon className="w-3.5 h-3.5" />
            {active.accuracySla}
          </div>

          <h3 className="text-2xl md:text-3xl font-bold text-white leading-tight">
            {active.title}
          </h3>

          <p className="text-slate-300 leading-relaxed">{active.summary}</p>

          <ul className="space-y-2.5 pt-1">
            {active.highlights.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2 pt-2">
            {active.formats.map((fmt) => (
              <span
                key={fmt}
                className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-slate-300"
              >
                {fmt}
              </span>
            ))}
          </div>

          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                trackCtaClick(
                  `Request Sample: ${active.tabLabel}`,
                  'sample_showcase_cta',
                  'modal'
                );
                setPilotService(active.serviceOption);
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white font-semibold shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:brightness-110 hover:-translate-y-0.5 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Request Free Sample Batch ({active.tabLabel})
            </button>
          </div>
        </div>

        {/* Right Schema Output Preview */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl bg-[#070714] border border-white/10 overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 bg-white/[0.04] border-b border-white/10">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <FileJson className="w-4 h-4 text-cyan-400" />
                <span>sample_deliverable.json</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[11px] font-mono">
                {active.visualTag}
              </span>
            </div>
            <pre className="p-5 text-xs md:text-sm font-mono text-emerald-300 overflow-x-auto leading-relaxed">
              <code>{active.sampleJson}</code>
            </pre>
          </div>
        </div>
      </div>

      <PilotRequestModal
        isOpen={pilotService !== null}
        onClose={() => setPilotService(null)}
        title={`Request Free ${active.tabLabel} Sample`}
        subtitle="Tell us about your dataset specifications and we will prepare a complimentary pilot batch."
        defaultService={pilotService || 'Free Pilot / Sample Dataset'}
        defaultSource={`Sample Showcase (${active.tabLabel})`}
        submitLabel="Request Free Sample Batch"
        mode="pilot"
      />
    </section>
  );
}
