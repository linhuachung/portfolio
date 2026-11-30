import { verifyAuth } from '@/features/auth/server';
import { getInboxSummary } from '@/features/inbox/server';
import { HttpError, handleApiError, successResponse } from '@/server/http';
import STATUS_CODES from '@/shared/constants/status';
import { withApiRoute } from '@/server/observability';

async function handleGET( req ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}
  try {
    return successResponse( 'Inbox summary retrieved', await getInboxSummary() );
  } catch ( error ) {
    return handleApiError( error, 'Inbox summary', new HttpError( STATUS_CODES.SERVICE_UNAVAILABLE, 'Inbox summary is temporarily unavailable' ) );
  }
}

export const GET = withApiRoute( handleGET, '/api/admin/contact/summary' );
