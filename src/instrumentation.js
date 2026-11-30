// Next.js calls this for any error thrown while rendering a page, a layout, a server action or a
// route handler that nothing else caught, so render failures are logged with their context too.
export async function onRequestError( error, request, context ) {
  const fields = {
    // The path without its query string: query values can hold what a visitor typed.
    path: request.path?.split( '?' )[0],
    method: request.method,
    routePath: context.routePath,
    routeType: context.routeType,
    renderSource: context.renderSource,
    digest: error?.digest
  };
  if ( process.env.NEXT_RUNTIME === 'nodejs' ) {
    const { logger } = await import( './server/observability/logger.js' );
    logger.error( 'request_error', { ...fields, error } );
    return;
  }
  // Edge runtime (middleware): the same shape, without the Node-only request context.
  // eslint-disable-next-line no-console
  console.error( JSON.stringify( { time: new Date().toISOString(), level: 'error', event: 'request_error', ...fields, error: { name: error?.name, message: error?.message } } ) );
}
