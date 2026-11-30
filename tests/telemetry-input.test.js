import assert from 'node:assert/strict';
import test from 'node:test';
import { parseDownloadTelemetry, parseVisitTelemetry } from '../src/features/analytics/server/telemetry-input.js';

test( 'visit telemetry keeps bounded browser metadata and safe local paths', () => {
  assert.deepEqual( parseVisitTelemetry( { path: '/resume?section=skills', userAgent: ' browser ', referer: ' https://example.com ' } ), {
    path: '/resume?section=skills',
    userAgent: 'browser',
    referer: 'https://example.com'
  } );
  assert.equal( parseVisitTelemetry( { path: 'https://malicious.example' } ).path, '/' );
  assert.equal( parseVisitTelemetry( { path: '//malicious.example' } ).path, '/' );
} );

test( 'download telemetry drops unsupported fields', () => {
  assert.deepEqual( parseDownloadTelemetry( { userAgent: 'browser', secret: 'ignored' } ), { userAgent: 'browser' } );
} );

test( 'tests, bots, local servers and the owner are never recorded as visitors', async () => {
  const { skipReason, humanTrafficWhere } = await import( '../src/features/analytics/server/classify-traffic.js' );
  const browser = 'Mozilla/5.0 (Windows NT 10.0) Chrome/130.0 Safari/537.36';
  assert.equal( skipReason( { host: 'www.chunglh.com', userAgent: browser } ), null );
  assert.equal( skipReason( { host: '127.0.0.1:3100', userAgent: browser } ), 'local' );
  assert.equal( skipReason( { host: 'localhost:3000', userAgent: browser } ), 'local' );
  assert.equal( skipReason( { host: 'www.chunglh.com', userAgent: 'Mozilla/5.0 HeadlessChrome/130.0' } ), 'automation' );
  assert.equal( skipReason( { host: 'www.chunglh.com', userAgent: 'Googlebot/2.1' } ), 'bot' );
  assert.equal( skipReason( { host: 'www.chunglh.com', userAgent: browser, internal: true } ), 'internal' );

  const rules = JSON.stringify( humanTrafficWhere );
  assert.match( rules, /HeadlessChrome/ );
  assert.match( rules, /127\.0\.0\.1/ );
  assert.match( rules, /192\.168\./ );
  assert.doesNotMatch( rules, /userId/, 'real visits from older code carry a user id' );
} );

test( 'only a signed owner marker counts as internal; a hand-set cookie does not', async () => {
  process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
  const { createInternalMark, isInternalMark } = await import( '../src/features/analytics/server/internal-mark.js' );
  const mark = createInternalMark();
  assert.equal( isInternalMark( mark ), true );
  // The old unsigned value, guesses and tampering are all refused.
  for ( const forged of ['1', 'true', `${mark}x`, mark.replace( /^\d+/, '1' ), `${mark}.extra`, '', undefined] ) {
    assert.equal( isInternalMark( forged ), false, String( forged ) );
  }
} );
