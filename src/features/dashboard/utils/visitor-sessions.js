// Turns stored page views and CV downloads into visits ("sessions") a person can read:
// where the visitor came from, what they opened, and whether they took the CV.
// Raw IPs and user agents are only used here to group rows; they never leave the server.

const SESSION_GAP_MS = 30 * 60 * 1000;
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const CHANNELS = [
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, 'LinkedIn'],
  [/(^|\.)threads\.(net|com)$/, 'Threads'],
  [/(^|\.)(facebook|fb)\.com$|^fb\.me$/, 'Facebook'],
  // Email apps before search: the Gmail app reports itself as com.google.android.gm.
  [/^mail\.|outlook\.|^com\.google\.android\.gm$/, 'Email'],
  [/(^|\.)(google)\.[a-z.]+$|(^|\.)bing\.com$|(^|\.)duckduckgo\.com$|(^|\.)coccoc\.com$/, 'Search'],
  [/(^|\.)github\.com$/, 'GitHub'],
  [/(^|\.)(itviec|topcv|vietnamworks|indeed|glassdoor|careerviet)\./, 'Job boards']
];

/** Channel for the referrer that started a visit. Links from the site itself count as direct. */
export function channelFor( referer, siteHost = 'chunglh.com' ) {
  if ( !referer ) {return 'Direct';}
  let host;
  try {
    host = new URL( referer ).hostname.toLowerCase();
  } catch {
    return 'Direct';
  }
  const bare = host.replace( /^(www|m|l|lm)\./, '' );
  if ( bare === siteHost || bare.endsWith( `.${siteHost}` ) || /^(localhost|127\.0\.0\.1)$/.test( bare ) ) {return 'Direct';}
  return CHANNELS.find( ( [pattern] ) => pattern.test( bare ) )?.[1] || 'Other sites';
}

export const deviceFor = userAgent => ( /Mobi|Android|iPhone|iPad/i.test( userAgent || '' ) ? 'Phone' : 'Desktop' );

const PAGE_LABELS = { '/': 'Home', '/resume': 'Resume', '/services': 'Expertise', '/contact': 'Contact', '/work': 'Work', '/cv': 'CV online' };

export function pageLabel( path ) {
  const clean = ( path || '/' ).split( '?' )[0].replace( /\/+$/, '' ) || '/';
  return PAGE_LABELS[clean] || clean;
}

/** 'YYYY-MM-DD' in Vietnam time. */
export const vietnamDay = time => new Date( new Date( time ).getTime() + VIETNAM_OFFSET_MS ).toISOString().slice( 0, 10 );

const visitorKey = row => `${row.ip || '?'}|${row.userAgent || '?'}`;

/**
 * Groups page views into visits (a new visit after 30 idle minutes per visitor) and
 * attaches each CV download to the visit it happened in. A download with no tracked
 * page view (someone opened a shared /cv link) becomes a visit of its own.
 * @param {{ createdAt: Date, path?: string, referer?: string, ip?: string, userAgent?: string }[]} visits
 * @param {{ createdAt: Date, ip?: string, userAgent?: string }[]} downloads
 */
export function buildSessions( visits, downloads, siteHost ) {
  const open = new Map();
  const sessions = [];
  [...visits].sort( ( a, b ) => new Date( a.createdAt ) - new Date( b.createdAt ) ).forEach( row => {
    const key = visitorKey( row );
    const time = new Date( row.createdAt ).getTime();
    let session = open.get( key );
    if ( !session || time - session.end > SESSION_GAP_MS ) {
      session = { key, start: time, end: time, channel: channelFor( row.referer, siteHost ), device: deviceFor( row.userAgent ), pages: [], tookCv: false };
      open.set( key, session );
      sessions.push( session );
    }
    session.end = time;
    session.pages.push( pageLabel( row.path ) );
  } );

  [...downloads].sort( ( a, b ) => new Date( a.createdAt ) - new Date( b.createdAt ) ).forEach( row => {
    const key = visitorKey( row );
    const time = new Date( row.createdAt ).getTime();
    const session = sessions.find( item => item.key === key && time >= item.start - 60_000 && time <= item.end + SESSION_GAP_MS );
    if ( session ) {
      session.tookCv = true;
      session.end = Math.max( session.end, time );
      return;
    }
    sessions.push( { key, start: time, end: time, channel: 'Direct', device: deviceFor( row.userAgent ), pages: [], tookCv: true, cvOnly: true } );
  } );

  return sessions.map( ( { key: _key, ...session } ) => {
    const journey = session.pages.filter( ( page, index ) => page !== session.pages[index - 1] );
    const readDeeply = session.tookCv || session.pages.length >= 3;
    return {
      ...session,
      journey: session.cvOnly ? ['Opened the CV from a shared link'] : journey,
      readDeeply,
      outcome: session.tookCv ? 'Took CV' : readDeeply ? 'Read deeply' : session.pages.length > 1 ? 'Looked around' : 'Left'
    };
  } );
}

/** Sessions, deep reads and CV takes per Vietnam day for the last `days` days, zero-filled. */
export function dailySeries( sessions, days, now = new Date() ) {
  const series = Array.from( { length: days }, ( _, index ) => ( { date: vietnamDay( now.getTime() - ( days - 1 - index ) * DAY_MS ), sessions: 0, cv: 0 } ) );
  const byDate = new Map( series.map( day => [day.date, day] ) );
  sessions.forEach( session => {
    const day = byDate.get( vietnamDay( session.start ) );
    if ( !day ) {return;}
    day.sessions += 1;
    if ( session.tookCv ) {day.cv += 1;}
  } );
  return series;
}

/** Sessions and CV takes per channel, busiest first. */
export function sourceBreakdown( sessions ) {
  const totals = new Map();
  sessions.forEach( session => {
    const entry = totals.get( session.channel ) || { channel: session.channel, sessions: 0, cv: 0 };
    entry.sessions += 1;
    if ( session.tookCv ) {entry.cv += 1;}
    totals.set( session.channel, entry );
  } );
  return [...totals.values()].sort( ( a, b ) => b.sessions - a.sessions || b.cv - a.cv );
}
