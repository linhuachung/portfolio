import { verifyAuth } from '@/features/auth/server';
import { draftProviderInfo } from '@/features/inbox/server';
import { successResponse } from '@/server/http';
import { withApiRoute } from '@/server/observability';

/** GET - which AI provider drafts inbox replies, shown before any customer text is sent. */
async function handleGET( req ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}
  return successResponse( 'AI draft provider', draftProviderInfo() );
}

export const GET = withApiRoute( handleGET, '/api/admin/ai-provider' );
