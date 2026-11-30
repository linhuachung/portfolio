import { AsyncLocalStorage } from 'node:async_hooks';

// One JSON object per line on stdout/stderr, which Vercel's runtime logs index and filter.
// Every line carries the request's context (requestId, route, method, actor) when there is one,
// so a single request can be followed from its first line to its last.

const context = new AsyncLocalStorage();

const SECRET_KEY = /pass(word)?|secret|token|authorization|cookie|api[-_]?key|credential/i;
const MAX_STRING = 1000;
const STACK_FRAMES = 8;

/** Runs `callback` with `fields` attached to every log line written inside it. */
export const withLogContext = ( fields, callback ) => context.run( { ...fields }, callback );

/** Adds fields (for example the signed-in admin) to the current request's log context. */
export function addLogContext( fields ) {
  const store = context.getStore();
  if ( store ) {Object.assign( store, fields );}
}

/** The current request id, or undefined outside a request. */
export const currentRequestId = () => context.getStore()?.requestId;

/** An error as plain fields: name, message, code, status, a short stack and its cause. */
export function serializeError( error, depth = 0 ) {
  if ( !( error instanceof Error ) ) {return { message: clip( String( error ) ) };}
  const fields = {
    name: error.name,
    message: clip( error.message ),
    ...( error.code !== undefined && { code: error.code } ),
    ...( error.status !== undefined && { status: error.status } ),
    stack: error.stack?.split( '\n' ).slice( 1, STACK_FRAMES + 1 ).map( line => line.trim() )
  };
  if ( error.cause && depth < 2 ) {fields.cause = serializeError( error.cause, depth + 1 );}
  return fields;
}

const clip = value => ( value.length > MAX_STRING ? `${value.slice( 0, MAX_STRING )}…` : value );

/** Secret-looking keys are redacted, long strings cut, errors serialized; depth-limited. */
export function redact( value, depth = 0 ) {
  if ( value instanceof Error ) {return serializeError( value );}
  if ( typeof value === 'string' ) {return clip( value );}
  if ( !value || typeof value !== 'object' ) {return value;}
  if ( depth > 4 ) {return '[depth]';}
  if ( Array.isArray( value ) ) {return value.slice( 0, 20 ).map( item => redact( item, depth + 1 ) );}
  return Object.fromEntries( Object.entries( value ).map( ( [key, item] ) => [key, SECRET_KEY.test( key ) ? '[redacted]' : redact( item, depth + 1 )] ) );
}

function write( level, event, fields = {} ) {
  const line = JSON.stringify( { time: new Date().toISOString(), level, event, ...context.getStore(), ...redact( fields ) } );
  if ( level === 'error' ) {console.error( line );}
  else if ( level === 'warn' ) {console.warn( line );}
  // The one console sink: every other module logs through `logger`.
  // eslint-disable-next-line no-console
  else {console.log( line );}
}

/**
 * `logger.info( 'login_succeeded', { adminId } )`: a stable event name plus structured fields.
 * error: something broke and may need action · warn: refused or degraded but handled ·
 * info: a significant event (a request served, content saved, an email sent).
 */
export const logger = {
  info: ( event, fields ) => write( 'info', event, fields ),
  warn: ( event, fields ) => write( 'warn', event, fields ),
  error: ( event, fields ) => write( 'error', event, fields )
};
