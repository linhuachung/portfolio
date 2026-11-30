import { verifyAuth } from '@/features/auth/server';
import { createReply, listReplies } from '@/features/inbox/server';
import { handleApiError, successResponse } from '@/server/http';
import { withApiRoute } from '@/server/observability';

/** GET - all replies for a contact, newest first */
async function handleGET( req, { params } ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}
  try {
    const { id } = await params;
    return successResponse( 'Replies retrieved successfully', await listReplies( id ) );
  } catch ( error ) {
    return handleApiError( error, 'Get contact replies' );
  }
}

/** POST - create a reply, email it unless `sendEmail` is false, and mark the contact replied */
async function handlePOST( req, { params } ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}
  try {
    const { id } = await params;
    const body = await req.json().catch( () => null );
    return successResponse( 'Reply created successfully', await createReply( id, body ) );
  } catch ( error ) {
    return handleApiError( error, 'Create contact reply' );
  }
}

export const GET = withApiRoute( handleGET, '/api/admin/contact/[id]/replies' );
export const POST = withApiRoute( handlePOST, '/api/admin/contact/[id]/replies' );
