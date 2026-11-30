import STATUS_CODES from '@/shared/constants/status';
import { clearAuthCookies } from '@/features/auth/server';
import { DataResponse } from '@/server/http';
import { NextResponse } from 'next/server';
import { withApiRoute } from '@/server/observability';

// Public on purpose: clearing cookies must also work when the access token has expired.
function handlePOST() {
  const response = NextResponse.json( DataResponse( STATUS_CODES.SUCCESS, 'Logged out', null ), { status: STATUS_CODES.SUCCESS } );
  return clearAuthCookies( response );
}

export const POST = withApiRoute( handlePOST, '/api/admin/auth/logout' );
