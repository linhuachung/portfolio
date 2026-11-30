import STATUS_CODES from '@/shared/constants/status';
import { NextResponse } from 'next/server';
import { currentRequestId, logger } from '@/server/observability';
import { DataResponse } from './data-response';
import { HttpError } from './http-error';

/** An error answer. It carries the request id, so a reported failure leads straight to its logs. */
export function createErrorResponse( statusCode, message ) {
  const requestId = currentRequestId();
  return NextResponse.json( { ...DataResponse( statusCode, message, null ), ...( requestId && { requestId } ) }, { status: statusCode } );
}

export function successResponse( message, data = null ) {
  return NextResponse.json( DataResponse( STATUS_CODES.SUCCESS, message, data ), { status: STATUS_CODES.SUCCESS } );
}

/**
 * HttpError keeps its status and message and is logged as a refusal (warn, or error when it
 * is a 5xx). Anything else is unexpected: it is logged in full (name, message, code, stack,
 * cause) and answered with `fallback` (a generic 500 unless the caller passes a friendlier one).
 * `context` names the operation, e.g. "Update user profile".
 */
export function handleApiError( error, context = 'API', fallback = new HttpError( STATUS_CODES.SERVER_ERROR, 'Internal server error' ) ) {
  if ( error instanceof HttpError ) {
    const level = error.status >= 500 ? 'error' : 'warn';
    logger[level]( 'api_refused', { operation: context, status: error.status, reason: error.message, ...( error.status >= 500 && { error } ) } );
    return createErrorResponse( error.status, error.message );
  }
  logger.error( 'api_error', { operation: context, error } );
  return createErrorResponse( fallback.status, fallback.message );
}
