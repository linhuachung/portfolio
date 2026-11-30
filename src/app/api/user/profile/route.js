import { getPublicProfile } from '@/features/profile/server';
import { handleApiError, successResponse } from '@/server/http';
import { withApiRoute } from '@/server/observability';

// Queries the database at request time.
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** GET - public owner profile. Contact details (email, phone, address) are never public. */
async function handleGET() {
  try {
    return successResponse( 'User profile retrieved', await getPublicProfile() );
  } catch ( error ) {
    return handleApiError( error, 'Get public user profile' );
  }
}

export const GET = withApiRoute( handleGET, '/api/user/profile' );
