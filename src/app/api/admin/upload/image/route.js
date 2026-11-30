import STATUS_CODES from '@/shared/constants/status';
import { handleApiError } from '@/server/http';
import { verifyAuth } from '@/features/auth/server';
import { DataResponse } from '@/server/http';
import { handleFileUpload, UPLOAD_TYPES } from '@/features/uploads/server';
import { NextResponse } from 'next/server';
import { withApiRoute } from '@/server/observability';

async function handlePOST( req ) {
  try {
    const authResult = await verifyAuth( req );
    if ( authResult.error ) {
      return authResult.error;
    }

    const result = await handleFileUpload( req, UPLOAD_TYPES.IMAGE );

    if ( result.error ) {
      return result.error;
    }

    return NextResponse.json(
      DataResponse( STATUS_CODES.SUCCESS, result.successMessage, result.data ),
      { status: STATUS_CODES.SUCCESS }
    );

  } catch ( error ) {
    return handleApiError( error, 'Image upload' );
  }
}

export const POST = withApiRoute( handlePOST, '/api/admin/upload/image' );
