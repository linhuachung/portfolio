import prismadb from '@/server/db';
import { transparentPixelResponse } from '@/server/http';
import { withTimeout } from '@/server/utils';
import { withApiRoute } from '@/server/observability';

const objectIdPattern = /^[a-f\d]{24}$/i;

async function handleGET( _req, { params } ) {
  try {
    const { id } = await params;
    if ( objectIdPattern.test( id || '' ) ) {
      await withTimeout( prismadb.contact.update( { where: { id }, data: { emailOpenedAt: new Date() } } ), 1500 );
    }
  } catch {
    // Tracking pixels are best-effort and always return an image.
  }
  return transparentPixelResponse();
}

export const GET = withApiRoute( handleGET, '/api/user/contact/[id]/track-email' );
