import { verifyAuth } from '@/features/auth/server';
import { buildWritingPrompt, normalizeWritingRequest, parseWritingResponse, WRITING_SYSTEM } from '@/features/content-studio/utils/writing-request';
import { draftProvider } from '@/features/inbox/server';
import { DataResponse, HttpError, handleApiError, successResponse } from '@/server/http';
import { consumeRateLimit } from '@/server/security';
import STATUS_CODES from '@/shared/constants/status';
import { NextResponse } from 'next/server';
import { logger, withApiRoute } from '@/server/observability';

export const dynamic = 'force-dynamic';

// Its own allowance, apart from inbox replies; one request (all options) counts once.
const WRITING_RATE_LIMIT = { limit: 20, windowMs: 15 * 60 * 1000 };

/** POST `{ kind, field, mode, notes, record }`: draft or polish résumé text for the owner to review. */
async function handlePOST( req ) {
  const authResult = await verifyAuth( req );
  if ( authResult.error ) {return authResult.error;}

  const provider = draftProvider();
  if ( !provider ) {
    return NextResponse.json( DataResponse( STATUS_CODES.SERVICE_UNAVAILABLE, 'AI writing is off: add GROQ_API_KEY (free) or GEMINI_API_KEY on the server.', null ), { status: STATUS_CODES.SERVICE_UNAVAILABLE } );
  }

  let request;
  try {
    request = normalizeWritingRequest( await req.json().catch( () => ( {} ) ) );
  } catch ( error ) {
    return NextResponse.json( DataResponse( STATUS_CODES.BAD_REQUEST, error.message, null ), { status: STATUS_CODES.BAD_REQUEST } );
  }

  const rateLimit = consumeRateLimit( `admin-ai-writing:${authResult.decoded.id}`, WRITING_RATE_LIMIT );
  if ( !rateLimit.allowed ) {
    const retryAfter = Math.max( 1, Math.ceil( ( rateLimit.resetAt - Date.now() ) / 1000 ) );
    return NextResponse.json(
      DataResponse( 429, `AI writing limit reached. Try again in ${Math.ceil( retryAfter / 60 )} min.`, null ),
      { status: 429, headers: { 'Retry-After': String( retryAfter ) } }
    );
  }

  try {
    const started = performance.now();
    const raw = await provider.generate( buildWritingPrompt( request ), { system: WRITING_SYSTEM, maxTokens: 1500 } );
    const providerMs = Math.round( performance.now() - started );
    let options;
    try {
      options = parseWritingResponse( raw, request );
    } catch ( error ) {
      logger.warn( 'ai_draft_unusable', { provider: provider.label, model: provider.model(), providerMs, reason: error.message } );
      throw new HttpError( STATUS_CODES.SERVICE_UNAVAILABLE, error.message );
    }
    // What was asked and how it went; never the owner's notes or the draft text.
    logger.info( 'ai_draft_generated', { provider: provider.label, model: provider.model(), kind: request.kind, field: request.field, mode: request.mode, providerMs } );
    return successResponse( 'Draft ready for review', { ...options, mode: request.mode, provider: provider.label, model: provider.model() } );
  } catch ( error ) {
    return handleApiError( error, 'AI writing', new HttpError( STATUS_CODES.SERVICE_UNAVAILABLE, 'The AI could not write a draft. Try again.' ) );
  }
}

export const POST = withApiRoute( handlePOST, '/api/admin/content/ai-draft' );
