import { INTERNAL_COOKIE, isInternalMark } from '@/features/analytics/server';
import { submitContact } from '@/features/contact/server';
import { validateContactPayload } from '@/features/contact/utils/contact-validation';
import { createErrorResponse, handleApiError, successResponse } from '@/server/http';
import { consumeRateLimit, getClientKey } from '@/server/security';
import STATUS_CODES from '@/shared/constants/status';
import { NextResponse } from 'next/server';
import { withApiRoute } from '@/server/observability';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const CONTACT_RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };

async function handlePOST( req ) {
  const rateLimit = consumeRateLimit( getClientKey( req, 'contact' ), CONTACT_RATE_LIMIT );
  if ( !rateLimit.allowed ) {
    return NextResponse.json( { status: 429, message: 'Too many messages. Please try again later.' }, { status: 429 } );
  }

  try {
    const body = await req.json().catch( () => null );
    if ( !body || typeof body !== 'object' ) {return createErrorResponse( STATUS_CODES.BAD_REQUEST, 'Invalid request body' );}

    const validation = validateContactPayload( body );
    if ( !validation.valid ) {
      // The form maps each { field, message } back onto its input.
      return NextResponse.json( {
        status: STATUS_CODES.BAD_REQUEST,
        message: 'Validation failed',
        errors: Object.entries( validation.errors ).map( ( [field, message] ) => ( { field, message } ) )
      }, { status: STATUS_CODES.BAD_REQUEST } );
    }

    // Only the owner's signed marker files a message as a test; a hand-set cookie does not.
    const internal = isInternalMark( req.cookies.get( INTERNAL_COOKIE )?.value );
    const result = await submitContact( { ...body, ...validation.data }, { internal } );
    return successResponse( 'Contact form submitted successfully', result );
  } catch ( error ) {
    return handleApiError( error, 'Submit contact form' );
  }
}

export const POST = withApiRoute( handlePOST, '/api/user/contact' );
