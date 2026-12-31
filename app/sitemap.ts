import { MetadataRoute } from 'next';
import prisma from '@/lib/prisma';
import { dataCollectionServices } from '@/content/services/data-collection';
import { dataLabelingServices } from '@/content/services/data-labeling';
import { dataProcessingServices } from '@/content/services/data-processing';
import { blogPosts } from '@/content/blog-posts';
import { caseStudies } from '@/content/case-studies';
import { solutions } from '@/content/solutions';
import { industries } from '@/content/industries';

export const dynamic = 'force-dynamic';

const SERVICE_CATEGORIES = new Set([
  'data-collection',
  'data-labeling',
  'data-processing',
]);

function normalizeSlug(raw: string, prefix?: string): string {
  let clean = raw.trim().replace(/^\/+/, '');
  if (prefix && clean.startsWith(`${prefix}/`)) {
    clean = clean.slice(prefix.length + 1);
  }
  return clean.replace(/^\/+/, '');
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://loopernode.in';
  const nowIso = new Date().toISOString();
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();

  const addEntry = (
    path: string,
    options: {
      lastModified?: string | Date;
      changeFrequency?: MetadataRoute.Sitemap[number]['changeFrequency'];
      priority?: number;
    } = {}
  ) => {
    const cleanPath = path === '' ? '' : `/${path.replace(/^\/+/, '')}`;
    const url = `${baseUrl}${cleanPath}`;
    if (!entries.has(url)) {
      entries.set(url, {
        url,
        lastModified:
          options.lastModified instanceof Date
            ? options.lastModified.toISOString()
            : options.lastModified || nowIso,
        changeFrequency: options.changeFrequency || 'weekly',
        priority: options.priority ?? 0.7,
      });
    }
  };

  // Static pages
  const staticRoutes = [
    '',
    '/about',
    '/contact',
    '/services',
    '/services/data-collection',
    '/services/data-labeling',
    '/services/data-processing',
    '/solutions',
    '/industries',
    '/blog',
    '/docs',
    '/case-studies',
    '/api-reference',
    '/security',
    '/privacy',
    '/terms',
    '/cookie',
    '/careers',
    '/partners',
  ];

  for (const route of staticRoutes) {
    addEntry(route, {
      changeFrequency: 'weekly',
      priority: route === '' ? 1 : 0.8,
    });
  }

  // Solutions & Industries routes
  for (const solution of solutions) {
    addEntry(`/solutions/${solution.slug}`, {
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }
  for (const industry of industries) {
    addEntry(`/industries/${industry.slug}`, {
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  // Dynamic CMS records from database (prioritized over fallback content)
  try {
    const [dbPosts, dbCaseStudies, dbServices, dbJobs] = await Promise.all([
      prisma.blogPost.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.caseStudy.findMany({
        select: { slug: true, updatedAt: true },
      }),
      prisma.service.findMany({
        select: { slug: true, category: true, updatedAt: true },
      }),
      prisma.jobPosting.findMany({
        where: { status: 'OPEN' },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    for (const post of dbPosts) {
      const slug = normalizeSlug(post.slug, 'blog');
      if (slug) {
        addEntry(`/blog/${slug}`, {
          lastModified: post.updatedAt,
          changeFrequency: 'weekly',
          priority: 0.75,
        });
      }
    }

    for (const study of dbCaseStudies) {
      const slug = normalizeSlug(study.slug, 'case-studies');
      if (slug) {
        addEntry(`/case-studies/${slug}`, {
          lastModified: study.updatedAt,
          changeFrequency: 'monthly',
          priority: 0.75,
        });
      }
    }

    for (const service of dbServices) {
      if (service.category && SERVICE_CATEGORIES.has(service.category)) {
        const slug = normalizeSlug(service.slug);
        if (slug) {
          addEntry(`/services/${service.category}/${slug}`, {
            lastModified: service.updatedAt,
            changeFrequency: 'monthly',
            priority: 0.7,
          });
        }
      }
    }

    for (const job of dbJobs) {
      const slug = normalizeSlug(job.slug, 'careers');
      if (slug) {
        addEntry(`/careers/${slug}`, {
          lastModified: job.updatedAt,
          changeFrequency: 'weekly',
          priority: 0.65,
        });
      }
    }
  } catch (error) {
    console.error('[Sitemap] Failed to load database routes, using static fallbacks:', error);
  }

  // Fallback static content routes (deduplicated via Map)
  for (const service of dataCollectionServices) {
    addEntry(`/services/data-collection/${service.slug}`, {
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }
  for (const service of dataLabelingServices) {
    addEntry(`/services/data-labeling/${service.slug}`, {
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }
  for (const service of dataProcessingServices) {
    addEntry(`/services/data-processing/${service.slug}`, {
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }
  for (const post of blogPosts) {
    addEntry(`/blog/${post.slug}`, {
      lastModified: post.date,
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }
  for (const study of caseStudies) {
    addEntry(`/case-studies/${study.slug}`, {
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  // Localized European SEO pages
  const localizedRoutes = [
    '/de/datenannotation', '/de/datenerfassung', '/de/datenverarbeitung',
    '/fr/annotation-donnees', '/fr/collecte-donnees', '/fr/traitement-donnees',
    '/it/annotazione-dati', '/it/raccolta-dati', '/it/elaborazione-dati',
    '/es/anotacion-datos', '/es/recopilacion-datos', '/es/procesamiento-datos',
    '/nl/data-annotatie', '/nl/dataverzameling', '/nl/dataverwerking',
  ];
  for (const route of localizedRoutes) {
    addEntry(route, {
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  return Array.from(entries.values());
}
