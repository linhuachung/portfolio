import { verifyAuth } from '@/features/auth/server';
import { getContactDetail, updateContact } from '@/features/inbox/server';
import { handleApiError, successResponse } from '@/server/http';
import { withApiRoute } from '@/server/observability';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** GET - one contact with its replies */
async function handleGET( req, { params } ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}
  try {
    const { id } = await params;
    return successResponse( 'Contact retrieved successfully', await getContactDetail( id ) );
  } catch ( error ) {
    return handleApiError( error, 'Get contact detail' );
  }
}

/** PUT - update status and/or the legacy single reply field */
async function handlePUT( req, { params } ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}
  try {
    const { id } = await params;
    const body = await req.json().catch( () => null );
    return successResponse( 'Contact updated successfully', await updateContact( id, body ) );
  } catch ( error ) {
    return handleApiError( error, 'Update contact' );
  }
}

export const GET = withApiRoute( handleGET, '/api/admin/contact/[id]' );
export const PUT = withApiRoute( handlePUT, '/api/admin/contact/[id]' );
