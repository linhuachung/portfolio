import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSessions, channelFor, dailySeries, pageLabel, sourceBreakdown, vietnamDay } from '../src/features/dashboard/utils/visitor-sessions.js';

test( 'referrers map to the channels a job seeker cares about', () => {
  assert.equal( channelFor( null ), 'Direct' );
  assert.equal( channelFor( 'https://www.linkedin.com/feed/' ), 'LinkedIn' );
  assert.equal( channelFor( 'https://l.threads.com/?u=x' ), 'Threads' );
  assert.equal( channelFor( 'https://lm.facebook.com/l.php' ), 'Facebook' );
  assert.equal( channelFor( 'https://www.google.com.vn/' ), 'Search' );
  assert.equal( channelFor( 'android-app://com.google.android.gm/' ), 'Email' );
  assert.equal( channelFor( 'https://mail.google.com/' ), 'Email' );
  assert.equal( channelFor( 'https://itviec.com/jobs' ), 'Job boards' );
  assert.equal( channelFor( 'https://www.chunglh.com/resume' ), 'Direct', 'moving around the site is not a source' );
  assert.equal( channelFor( 'https://example.org/post' ), 'Other sites' );
  assert.equal( channelFor( 'not a url' ), 'Direct' );
} );

test( 'page labels ignore query strings and trailing slashes', () => {
  assert.equal( pageLabel( '/' ), 'Home' );
  assert.equal( pageLabel( '/resume/?section=skills' ), 'Resume' );
  assert.equal( pageLabel( '/services' ), 'Expertise' );
} );

test( 'page views group into visits that end after 30 idle minutes', () => {
  const at = minutes => new Date( Date.UTC( 2026, 10, 20, 2, minutes ) );
  const visitor = { ip: '1.1.1.1', userAgent: 'Mozilla/5.0 (iPhone)' };
  const visits = [
    { ...visitor, createdAt: at( 0 ), path: '/', referer: 'https://www.linkedin.com/' },
    { ...visitor, createdAt: at( 2 ), path: '/resume', referer: 'https://www.linkedin.com/' },
    { ...visitor, createdAt: at( 3 ), path: '/resume', referer: 'https://www.linkedin.com/' },
    { ...visitor, createdAt: at( 5 ), path: '/contact', referer: 'https://www.linkedin.com/' },
    { ...visitor, createdAt: at( 50 ), path: '/', referer: null }
  ];
  const downloads = [
    { ...visitor, createdAt: at( 6 ) },
    { ip: '2.2.2.2', userAgent: 'Desktop', createdAt: at( 10 ) }
  ];
  const sessions = buildSessions( visits, downloads );

  assert.equal( sessions.length, 3 );
  const [first, second, cvOnly] = sessions;
  assert.equal( first.channel, 'LinkedIn' );
  assert.equal( first.device, 'Phone' );
  assert.deepEqual( first.journey, ['Home', 'Resume', 'Contact'], 'repeated pages collapse' );
  assert.equal( first.tookCv, true );
  assert.equal( first.outcome, 'Took CV' );
  assert.equal( second.outcome, 'Left' );
  assert.equal( cvOnly.cvOnly, true );
  assert.equal( 'key' in first, false, 'grouping keys never leave the server helper' );

  const sources = sourceBreakdown( sessions );
  assert.deepEqual( sources[0], { channel: 'Direct', sessions: 2, cv: 1 } );
} );

test( 'daily series is zero-filled in Vietnam time', () => {
  const now = new Date( Date.UTC( 2026, 10, 28, 20, 0 ) ); // Nov 29, 03:00 in Vietnam
  assert.equal( vietnamDay( now ), '2026-11-29' );
  const series = dailySeries( [{ start: Date.UTC( 2026, 10, 28, 18, 0 ), tookCv: true }], 3, now );
  assert.deepEqual( series.map( day => day.date ), ['2026-11-27', '2026-11-28', '2026-11-29'] );
  assert.deepEqual( series[2], { date: '2026-11-29', sessions: 1, cv: 1 } );
} );

test( 'overview sentences lead with what needs the owner', async () => {
  const { overviewHeadline, overviewLede } = await import( '../src/features/dashboard/utils/overview-summary.js' );
  assert.equal(
    overviewHeadline( { todos: [{ kind: 'reply', waitingDays: 318 }], numbers: { waitingReplies: 1, cvTaken: 4 }, rangeDays: 30 } ),
    'A message has waited 318 days for your reply. 4 people took your CV in the last 30 days.'
  );
  assert.equal( overviewHeadline( { todos: [], numbers: {} } ), 'Nothing needs you right now.' );
  assert.equal(
    overviewLede( { numbers: { sessions: 31, previous: { sessions: 24 } }, sources: [{ channel: 'Threads', sessions: 12 }], rangeDays: 30 } ),
    '31 visits in the last 30 days, 7 more than the 30 days before. Most came from Threads.'
  );
} );
