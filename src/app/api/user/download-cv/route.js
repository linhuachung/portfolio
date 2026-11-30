import { getOwnerCv } from '@/features/uploads/server';
import { HttpError } from '@/server/http';
import { NextResponse } from 'next/server';
import { CV_LINKS } from '@/features/portfolio/constants/resume';
import { withApiRoute } from '@/server/observability';
import { logger } from '@/server/observability';

// Fetches from storage at request time.
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function handleGET( req ) {
  try {
    const { buffer, fileName } = await getOwnerCv();
    // A clean, safe name: no upload timestamp, nothing a header could misread.
    const downloadName = fileName.replace( /^(CV_)?\d{10,}_/, '' ).replace( /[^A-Za-z0-9._-]+/g, '_' ) || 'CV.pdf';
    return new NextResponse( buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${downloadName}"`,
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    } );
  } catch ( error ) {
    // Visitors click this from a button: with no uploaded PDF (or storage down) they get
    // the online CV instead of an error page. The cause is still logged for the owner.
    if ( !( error instanceof HttpError ) || error.status >= 500 ) {logger.error( 'cv_download_failed', { error } );}
    else {logger.warn( 'cv_download_unavailable', { status: error.status, reason: error.message } );}
    return NextResponse.redirect( new URL( CV_LINKS.view, req.url ), 307 );
  }
}

export const GET = withApiRoute( handleGET, '/api/user/download-cv' );
