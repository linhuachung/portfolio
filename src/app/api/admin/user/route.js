import { verifyAuth } from '@/features/auth/server';
import { getAdminProfile, updateAdminProfile } from '@/features/profile/server';
import { HttpError, handleApiError, successResponse } from '@/server/http';
import STATUS_CODES from '@/shared/constants/status';
import { CONTENT_TAG } from '@/features/content/server';
import { revalidateTag } from 'next/cache';
import { withApiRoute } from '@/server/observability';

/** GET - owner profile for the admin editor */
async function handleGET( req ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}
  try {
    return successResponse( 'User profile retrieved', await getAdminProfile() );
  } catch ( error ) {
    return handleApiError( error, 'Get user profile' );
  }
}

/** PUT - update the owner profile and replace its social links */
async function handlePUT( req ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}
  try {
    const body = await req.json().catch( () => null );
    if ( !body || typeof body !== 'object' ) {throw new HttpError( STATUS_CODES.BAD_REQUEST, 'Invalid request body' );}
    const profile = await updateAdminProfile( body );
    revalidateTag( CONTENT_TAG );
    return successResponse( 'User profile updated successfully', profile );
  } catch ( error ) {
    return handleApiError( error, 'Update user profile' );
  }
}

export const GET = withApiRoute( handleGET, '/api/admin/user' );
export const PUT = withApiRoute( handlePUT, '/api/admin/user' );
