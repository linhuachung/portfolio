import { unstable_cache } from 'next/cache';
import { CONTENT_TAG } from './content-tag';
import { readPublicContent } from './public-content';

const REVALIDATE_SECONDS = 300;

// Read straight from the database, never by calling this site's own /api/content over HTTP:
// that hop failed behind Vercel's deployment protection (previews), depended on trusting the
// Host header, and cost a second function call per render. Kept five minutes under CONTENT_TAG;
// saving in the admin clears it at once. A failed read is not cached.
const cachedContent = unstable_cache(
  async () => ( await readPublicContent() ).data,
  ['public-site-content'],
  { revalidate: REVALIDATE_SECONDS, tags: [CONTENT_TAG] }
);

/** Site content for server-rendered pages (the same payload /api/content serves). */
export async function fetchSiteContent() {
  return cachedContent();
}
