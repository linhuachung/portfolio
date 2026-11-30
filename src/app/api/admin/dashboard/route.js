import { verifyAuth } from '@/features/auth/server';
import { getDashboardOverview, parseDashboardRange } from '@/features/dashboard/server';
import { successResponse } from '@/server/http';
import { withApiRoute } from '@/server/observability';

async function handleGET( req ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}

  const range = parseDashboardRange( new URL( req.url ).searchParams );
  const { databaseAvailable, overview } = await getDashboardOverview( range );
  return successResponse( databaseAvailable ? 'Dashboard data retrieved' : 'Dashboard is using offline data', overview );
}

export const GET = withApiRoute( handleGET, '/api/admin/dashboard' );
