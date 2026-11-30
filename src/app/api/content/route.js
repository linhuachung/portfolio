import { readPublicContent } from '@/features/content/server';
import { handleApiError, successResponse } from '@/server/http';
import { withApiRoute } from '@/server/observability';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** GET - every public content section: profile, experiences, projects, skills, education, about, services. */
async function handleGET() {
  try {
    const { data, stale } = await readPublicContent();
    const response = successResponse( 'Site content retrieved', data );
    // Pages keep their own copy (five minutes, cleared on every admin save), so this answer is
    // never cached at the edge: a save shows on the site at once.
    response.headers.set( 'Cache-Control', 'no-store' );
    if ( stale ) {response.headers.set( 'X-Content-Stale', '1' );}
    return response;
  } catch ( error ) {
    return handleApiError( error, 'Get site content' );
  }
}

export const GET = withApiRoute( handleGET, '/api/content' );
