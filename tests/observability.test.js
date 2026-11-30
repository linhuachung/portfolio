import assert from 'node:assert/strict';
import test from 'node:test';
import { addLogContext, logger, redact, serializeError, withLogContext } from '../src/server/observability/logger.js';
import { withApiRoute } from '../src/server/observability/with-api-route.js';

// Captures what the logger writes, as parsed JSON lines.
/* eslint-disable no-console */
async function capture( run ) {
  const lines = [];
  const original = { log: console.log, warn: console.warn, error: console.error };
  for ( const level of ['log', 'warn', 'error'] ) {console[level] = text => lines.push( JSON.parse( text ) );}
  try {
    await run();
  } finally {
    Object.assign( console, original );
  }
  return lines;
}
/* eslint-enable no-console */

test( 'every line is one JSON object with a stable event name and the request context', async () => {
  const lines = await capture( () => withLogContext( { requestId: 'req-1', route: '/api/x' }, () => {
    addLogContext( { adminId: 'a1' } );
    logger.info( 'content_saved', { section: 'projects' } );
  } ) );
  assert.equal( lines.length, 1 );
  assert.deepEqual( { ...lines[0], time: undefined }, { time: undefined, level: 'info', event: 'content_saved', requestId: 'req-1', route: '/api/x', adminId: 'a1', section: 'projects' } );
} );

test( 'secrets are redacted, long text is cut and errors keep their cause', () => {
  const cleaned = redact( { password: 'x', nested: { apiKey: 'y', authorization: 'Bearer z' }, note: 'a'.repeat( 2000 ) } );
  assert.equal( cleaned.password, '[redacted]' );
  assert.equal( cleaned.nested.apiKey, '[redacted]' );
  assert.equal( cleaned.nested.authorization, '[redacted]' );
  assert.ok( cleaned.note.length <= 1001 );
  const error = serializeError( new Error( 'save failed', { cause: Object.assign( new Error( 'connection refused' ), { code: 'ECONNREFUSED' } ) } ) );
  assert.equal( error.message, 'save failed' );
  assert.equal( error.cause.code, 'ECONNREFUSED' );
  assert.ok( Array.isArray( error.stack ) && error.stack.length > 0 );
} );

const request = ( headers = {} ) => new Request( 'https://site.test/api/thing?q=secret', { method: 'POST', headers } );

test( 'a served request logs one api_request line and returns its request id', async () => {
  let response;
  const lines = await capture( async () => {
    response = await withApiRoute( async () => Response.json( { ok: true } ), '/api/thing' )( request( { 'x-vercel-id': 'sin1::abc-123' } ) );
  } );
  assert.equal( response.headers.get( 'x-request-id' ), 'sin1::abc-123' );
  const [line] = lines;
  assert.equal( line.event, 'api_request' );
  assert.equal( line.level, 'info' );
  assert.equal( line.status, 200 );
  assert.equal( line.route, '/api/thing' );
  assert.equal( line.requestId, 'sin1::abc-123' );
  assert.equal( typeof line.durationMs, 'number' );
} );

test( 'a refused request is a warning; an exception is logged in full and answered with its id', async () => {
  const refused = await capture( () => withApiRoute( async () => Response.json( {}, { status: 401 } ), '/api/thing' )( request() ) );
  assert.equal( refused[0].level, 'warn' );
  assert.equal( refused[0].status, 401 );

  let response;
  const crashed = await capture( async () => {
    response = await withApiRoute( async () => { throw new TypeError( 'boom' ); }, '/api/thing' )( request( { 'x-request-id': 'bad id with spaces' } ) );
  } );
  const body = await response.json();
  assert.equal( response.status, 500 );
  // An unsafe incoming id is replaced, never echoed.
  assert.notEqual( body.requestId, 'bad id with spaces' );
  assert.equal( response.headers.get( 'x-request-id' ), body.requestId );
  const failure = crashed.find( line => line.event === 'api_unhandled_error' );
  assert.equal( failure.error.name, 'TypeError' );
  assert.equal( failure.error.message, 'boom' );
  assert.deepEqual( failure.query, ['q'] );
  assert.ok( crashed.every( line => line.requestId === body.requestId ) );
  assert.equal( crashed.at( -1 ).event, 'api_request' );
  assert.equal( crashed.at( -1 ).level, 'error' );
} );
