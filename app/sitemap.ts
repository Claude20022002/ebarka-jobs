import type { MetadataRoute } from 'next';
import { getJobs } from '@/lib/db/airtable.server';
import { generateJobSlug } from '@/lib/utils/slugify';

/**
 * Generate the sitemap for the website
 * This function runs at build time and creates a sitemap for all your pages
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Get the base URL from environment variable or default to localhost
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  // Define your static routes
  const staticRoutes = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/jobs`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ] as MetadataRoute.Sitemap;

  try {
    // Fetch all active jobs
    const jobs = await getJobs();

    // Create sitemap entries for each job using descriptive slugs
    const jobRoutes = jobs
      .filter(
        (job) =>
          job.posted_date && !Number.isNaN(new Date(job.posted_date).getTime())
      )
      .map((job) => ({
        url: `${baseUrl}/jobs/${generateJobSlug(job.title, job.company)}`,
        lastModified: new Date(job.posted_date),
        changeFrequency: 'daily' as const,
        priority: job.featured ? 0.9 : 0.7,
      }));

    // Combine all routes
    // NOTE: FasoJobs MVP — les pages catégories (type/level/location)
    // ont été supprimées (Phase 0). Seules les offres individuelles
    // sont ajoutées au sitemap.
    return [...staticRoutes, ...jobRoutes];
  } catch (_error) {
    // Return static routes if there's an error fetching jobs
    return staticRoutes;
  }
}
