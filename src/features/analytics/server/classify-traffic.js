// Which telemetry counts as a real visitor. New requests from tests, bots, local
// servers and the owner's own browser are not recorded; rows already stored are
// filtered out of every count with `humanTrafficWhere`.

import { isInternalMark } from './internal-mark.js';

/** Set on the owner's browser at admin sign-in (signed, see internal-mark); its visits are never recorded. */
export const INTERNAL_COOKIE = 'pf_internal';
export const INTERNAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const AUTOMATION_AGENT = /HeadlessChrome|Playwright|Puppeteer|Lighthouse/i;
const BOT_AGENT = /bot\b|crawler|spider|slurp|facebookexternalhit|preview|vercel-(screenshot|favicon)/i;
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

/** Loopback addresses written by local development and end-to-end runs. */
export const LOOPBACK_IPS = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];

/**
 * Why a telemetry request should be skipped, or null when it is a real visitor.
 * @param {{ host?: string|null, userAgent?: string|null, internal?: boolean }} request
 */
export function skipReason( { host, userAgent, internal } ) {
  if ( internal ) {return 'internal';}
  if ( host && LOCAL_HOST.test( host ) ) {return 'local';}
  if ( userAgent && AUTOMATION_AGENT.test( userAgent ) ) {return 'automation';}
  if ( userAgent && BOT_AGENT.test( userAgent ) ) {return 'bot';}
  return null;
}

/** Reads the fields `skipReason` needs from a Next.js request. */
export function telemetryRequestInfo( req ) {
  return {
    host: req.headers.get( 'host' ),
    userAgent: req.headers.get( 'user-agent' ),
    internal: isInternalMark( req.cookies?.get( INTERNAL_COOKIE )?.value )
  };
}

/**
 * Prisma filter for stored Visit and CvDownload rows made by real visitors: no
 * headless browsers, no loopback IPs (local runs) and no private-network IPs (the
 * seed script). `userId` is not a test marker: older code stored it on real visits.
 */
export const humanTrafficWhere = {
  AND: [
    { NOT: { userAgent: { contains: 'HeadlessChrome' } } },
    { NOT: { ip: { in: LOOPBACK_IPS } } },
    { NOT: { ip: { startsWith: '192.168.' } } },
    { NOT: { ip: { startsWith: '10.' } } }
  ]
};
