import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { dataCollectionServices } from '@/content/services/data-collection';
import { dataLabelingServices } from '@/content/services/data-labeling';
import { dataProcessingServices } from '@/content/services/data-processing';
import { industries } from '@/content/industries';
import { caseStudies as fallbackCaseStudies } from '@/content/case-studies';
import { blogPosts as fallbackBlogPosts } from '@/content/blog-posts';
import { homeFAQs } from '@/content/faqs';

export const dynamic = 'force-dynamic';

export async function GET() {
  let dbCaseStudies: Array<{ title: string; client: string; industry: string; challenge: string; slug: string }> = [];
  let dbPosts: Array<{ title: string; slug: string; excerpt: string | null }> = [];

  try {
    const [studies, posts] = await Promise.all([
      prisma.caseStudy.findMany({
        select: { title: true, client: true, industry: true, challenge: true, slug: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.blogPost.findMany({
        where: { published: true },
        select: { title: true, slug: true, excerpt: true },
        orderBy: { createdAt: 'desc' },
        take: 15,
      }),
    ]);
    dbCaseStudies = studies;
    dbPosts = posts;
  } catch {
    // Fallback cleanly if database is unavailable
  }

  const activeStudies =
    dbCaseStudies.length > 0
      ? dbCaseStudies
      : fallbackCaseStudies.map((cs) => ({
          title: cs.title,
          client: cs.client,
          industry: cs.industry,
          challenge: cs.challenge,
          slug: cs.slug,
        }));

  const activePosts =
    dbPosts.length > 0
      ? dbPosts
      : fallbackBlogPosts.map((bp) => ({
          title: bp.title,
          slug: bp.slug,
          excerpt: bp.excerpt,
        }));

  const lines: string[] = [
    '# Loopernode — Complete AI Data Services Reference',
    '',
    'Loopernode delivers enterprise AI training data collection, data annotation/labeling, multilingual audio & speech transcription, and data processing pipelines to machine learning laboratories and Fortune 500 enterprises across North America, Europe, UK, Middle East, and APAC.',
    '',
    '- Primary Website: https://loopernode.in',
    '- Contact: info@loopernode.in',
    '- Discovery Call: https://calendly.com/arjunds-loopernode/30min',
    '- Accuracy SLA: Up to 99.7%–99.9% via multi-pass human consensus QA',
    '- Data Security: NDA-backed workflows, strict access controls, and PII anonymization',
    '- Global Footprint: 50+ countries, 30+ languages supported',
    '',
    '## 1. AI Data Collection Services',
    ...dataCollectionServices.map(
      (s) => `- **${s.title}** (https://loopernode.in/services/data-collection/${s.slug}): ${s.description}`
    ),
    '',
    '## 2. AI Data Annotation, Labeling & Transcription Services',
    ...dataLabelingServices.map(
      (s) => `- **${s.title}** (https://loopernode.in/services/data-labeling/${s.slug}): ${s.description}`
    ),
    '',
    '## 3. Data Processing & Quality Assurance',
    ...dataProcessingServices.map(
      (s) => `- **${s.title}** (https://loopernode.in/services/data-processing/${s.slug}): ${s.description}`
    ),
    '',
    '## 4. Industries Served Globally',
    ...industries.map(
      (ind) => `- **${ind.name}** (https://loopernode.in/industries/${ind.slug}): ${ind.description}`
    ),
    '',
    '## 5. Case Studies',
    ...activeStudies.map(
      (cs) => `- **${cs.title}** (${cs.client} — ${cs.industry}, https://loopernode.in/case-studies/${cs.slug}): ${cs.challenge}`
    ),
    '',
    '## 6. Frequently Asked Questions',
    ...homeFAQs.flatMap((faq) => [`### ${faq.question}`, faq.answer, '']),
    '## 7. Recent Research & Blog Articles',
    ...activePosts.map((p) => {
      const cleanSlug = p.slug.replace(/^\/?(blog\/)?/, '').replace(/^\/+/, '');
      return `- [${p.title}](https://loopernode.in/blog/${cleanSlug}): ${p.excerpt || ''}`;
    }),
    '',
  ];

  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
