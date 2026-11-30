import { verifyAuth } from '@/features/auth/server';
import { CONTENT_TAG, getSectionVersion, getSiteContent, updateSiteContent } from '@/features/content/server';
import { HttpError, handleApiError, successResponse } from '@/server/http';
import STATUS_CODES from '@/shared/constants/status';
import { revalidateTag } from 'next/cache';
import { logger, withApiRoute } from '@/server/observability';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_BODY_BYTES = 256 * 1024;

/** GET - one content section for the admin editor. */
async function handleGET( req, { params } ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}
  try {
    const { key } = await params;
    const { content, updatedAt } = await getSiteContent();
    if ( content[key] === undefined ) {throw new HttpError( STATUS_CODES.NOT_FOUND, 'Unknown content section' );}
    // `version` is this section's own save time; the editor sends it back so a stale save is refused.
    return successResponse( 'Content section retrieved', { key, data: content[key], updatedAt, version: await getSectionVersion( key ) } );
  } catch ( error ) {
    return handleApiError( error, 'Get content section' );
  }
}

/** PUT - `{ data }` replaces one section, then every public page refreshes its copy. */
async function handlePUT( req, { params } ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}
  try {
    const { key } = await params;
    const text = await req.text();
    if ( text.length > MAX_BODY_BYTES ) {throw new HttpError( STATUS_CODES.BAD_REQUEST, 'Content is too large' );}
    let body;
    try {
      body = JSON.parse( text );
    } catch {
      throw new HttpError( STATUS_CODES.BAD_REQUEST, 'Invalid JSON' );
    }
    const saved = await updateSiteContent( key, body?.data, typeof body?.version === 'string' ? body.version : null );
    revalidateTag( CONTENT_TAG );
    logger.info( 'content_saved', { section: key, entries: Array.isArray( body?.data ) ? body.data.length : undefined, version: saved?.updatedAt } );
    return successResponse( 'Content saved', saved );
  } catch ( error ) {
    return handleApiError( error, 'Save content section' );
  }
}

export const GET = withApiRoute( handleGET, '/api/admin/content/[key]' );
export const PUT = withApiRoute( handlePUT, '/api/admin/content/[key]' );
