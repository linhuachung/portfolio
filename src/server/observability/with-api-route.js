import { logger, serializeError, withLogContext } from './logger.js';

const SAFE_ID = /^[\w:.-]{1,128}$/;

/** Vercel's own id when present (it matches the platform's request log), else a new one. */
function requestIdOf( req ) {
  const given = req.headers.get( 'x-request-id' ) || req.headers.get( 'x-vercel-id' );
  return given && SAFE_ID.test( given ) ? given : crypto.randomUUID();
}

const queryNames = req => {
  try {
    return [...new URL( req.url ).searchParams.keys()];
  } catch {
    return [];
  }
};

/**
 * Wraps a route handler: every request gets a request id (returned in `x-request-id`), every
 * log line inside it carries that id, and one `api_request` line records the outcome:
 * info under 400, warn for 4xx, error for 5xx, with status and duration. An exception nobody
 * caught is logged in full and answered with a 500 that names the request id.
 *
 * `route` is the route template (`/api/admin/contact/[id]`), so lines group by endpoint.
 */
export function withApiRoute( handler, route ) {
  return async function routeWithLogs( req, routeContext ) {
    const requestId = requestIdOf( req );
    const method = req.method;
    const started = performance.now();
    return withLogContext( { requestId, method, route }, async () => {
      let response;
      try {
        response = await handler( req, routeContext );
      } catch ( error ) {
        // Query parameter names only: their values can hold what someone typed.
        logger.error( 'api_unhandled_error', { error: serializeError( error ), query: queryNames( req ) } );
        response = Response.json( { status: 500, message: 'Internal server error', data: null, requestId }, { status: 500 } );
      }
      const status = response?.status ?? 200;
      const durationMs = Math.round( performance.now() - started );
      const level = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info';
      logger[level]( 'api_request', { status, durationMs } );
      response?.headers?.set( 'x-request-id', requestId );
      return response;
    } );
  };
}
