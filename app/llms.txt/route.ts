import { NextResponse } from 'next/server';

export const dynamic = 'force-static';

export async function GET() {
  const body = `# Loopernode — Global AI Data Services Provider

> Loopernode is an international AI training data partner providing enterprise AI data collection, data annotation & labeling, audio & speech transcription, and data processing services worldwide (North America, Europe, UK, Middle East, and APAC).

- Website: https://loopernode.in
- Contact Email: info@loopernode.in
- Discovery Call Booking: https://calendly.com/arjunds-loopernode/30min
- Full AI Index: https://loopernode.in/llms-full.txt

## Core Services

- [AI Data Services Overview](https://loopernode.in/services): End-to-end training data pipelines from raw collection to labeling, transcription, validation, and model-ready delivery.
- [AI Data Collection](https://loopernode.in/services/data-collection): Global 4K egocentric video capture, image collection, multilingual speech/audio recording, text corpora, sensor/IMU streams, medical imaging, satellite data, and synthetic data generation across 40+ countries.
- [AI Data Annotation & Labeling](https://loopernode.in/services/data-labeling): Pixel-perfect 2D/3D bounding boxes, polygons, semantic segmentation, 3D LiDAR point cloud labeling, video object tracking, NLP/NER tagging, audio annotation, and domain-expert RLHF human alignment.
- [Audio & Multilingual Transcription](https://loopernode.in/services/data-labeling/audio-annotation): Verbatim speech transcription, speaker diarization, time-coding, prosody tagging, and ASR datasets across 30+ languages and regional accents (< 1.5% WER).
- [Data Processing & Quality Assurance](https://loopernode.in/services/data-processing): Dataset cleaning, deduplication, PII anonymization, format conversion (COCO, YOLO, KITTI, JSONL, Parquet), and 99.7%+ multi-tier QA validation.

## Global Coverage & Compliance

- **Regions Served:** United States, United Kingdom, Germany, France, Netherlands, Spain, Italy, Canada, Australia, Singapore, UAE, Japan, and India.
- **Compliance & Security:** SOC 2 Type II, GDPR, and HIPAA-aligned workflows with NDA-backed clean-room environments and automated PII redaction.
- **Languages Supported:** 30+ global languages with native linguists and domain SMEs.
- **Onboarding & Pilots:** Free 100-sample pilot batches; standard pipeline launch within 48 hours.

## Key Pages

- [About Loopernode](https://loopernode.in/about)
- [Case Studies](https://loopernode.in/case-studies)
- [Industries Served](https://loopernode.in/industries)
- [Enterprise Solutions](https://loopernode.in/solutions)
- [Security & Privacy](https://loopernode.in/security)
- [Blog & Research Insights](https://loopernode.in/blog)
- [Contact Sales / Request Free Pilot](https://loopernode.in/contact)
`;

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
