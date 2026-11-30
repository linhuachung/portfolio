import assert from 'node:assert/strict';
import test from 'node:test';
import { parseAdminContactQuery } from '../src/features/inbox/server/contact-query.js';

test( 'admin contact query applies safe defaults and allowlists', () => {
  const parsed = parseAdminContactQuery( new URLSearchParams( 'status=unknown&page=-4&limit=999&sort=random' ) );

  assert.deepEqual( parsed, {
    status: 'all',
    query: '',
    page: 1,
    limit: 25,
    sort: 'newest'
  } );
} );

test( 'admin contact query normalizes supported filters', () => {
  const parsed = parseAdminContactQuery( new URLSearchParams( 'status=read&q=%20banking%20&page=3&limit=20&sort=oldest' ) );

  assert.deepEqual( parsed, {
    status: 'read',
    query: 'banking',
    page: 3,
    limit: 20,
    sort: 'oldest'
  } );
} );

test( 'the needs-reply view counts opened but unanswered messages', async () => {
  const { buildAdminContactWhere, NEEDS_REPLY_WHERE, parseAdminContactQuery } = await import( '../src/features/inbox/server/contact-query.js' );
  assert.equal( parseAdminContactQuery( new URLSearchParams( 'status=needs-reply' ) ).status, 'needs-reply' );
  const rules = JSON.stringify( NEEDS_REPLY_WHERE );
  assert.match( rules, /"status":\{"in":\["pending","read"\]\}/ );
  assert.match( rules, /"replies":\{"none":\{"emailSent":true\}\}/, 'a reply whose email failed does not count' );
  assert.match( rules, /"isTest":\{"isSet":false\}/, 'older messages without the flag still count' );
  assert.deepEqual( buildAdminContactWhere( { status: 'needs-reply', query: '' } ), { AND: [NEEDS_REPLY_WHERE] } );
} );

test( 'inbox search ignores letter case', async () => {
  const { buildAdminContactWhere, NOT_TEST_WHERE } = await import( '../src/features/inbox/server/contact-query.js' );
  const where = buildAdminContactWhere( { status: 'all', query: 'Hosoco' } );
  assert.deepEqual( where.AND.at( -1 ).OR[0], { name: { contains: 'Hosoco', mode: 'insensitive' } } );
  assert.deepEqual( where.AND[0], NOT_TEST_WHERE, 'test messages stay out of normal views' );
} );
