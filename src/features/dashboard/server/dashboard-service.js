import { humanTrafficWhere } from '@/features/analytics/server/classify-traffic';
import { getSiteContent } from '@/features/content/server/site-content-service';
import { SERVICE_LABELS } from '@/features/contact/constants/services';
import { NEEDS_REPLY_WHERE, NOT_TEST_WHERE } from '@/features/inbox/server/contact-query';
import prismadb from '@/server/db';
import { withTimeout } from '@/server/utils';
import { buildOverviewContent } from '../utils/overview';
import { buildSessions, dailySeries, sourceBreakdown } from '../utils/visitor-sessions';
import { logger } from '@/server/observability';

const DATABASE_TIMEOUT_MS = 4500;
const DAY_MS = 24 * 60 * 60 * 1000;
const RECENT_SESSIONS = 8;
const REPLY_TODOS = 5;
const SITE_HOST = 'chunglh.com';

const contactName = contact => contact.name || `${contact.firstname || ''} ${contact.lastname || ''}`.trim() || 'Someone';

async function loadRecords( since, previousStart ) {
  const inWindow = { createdAt: { gte: previousStart } };
  const telemetry = { createdAt: true, ip: true, userAgent: true };
  const [visits, downloads, waiting, newMessages, excludedVisits] = await Promise.all( [
    prismadb.visit.findMany( { where: { ...humanTrafficWhere, ...inWindow }, select: { ...telemetry, path: true, referer: true } } ),
    prismadb.cvDownload.findMany( { where: { ...humanTrafficWhere, ...inWindow }, select: telemetry } ),
    prismadb.contact.findMany( {
      where: NEEDS_REPLY_WHERE,
      orderBy: { createdAt: 'asc' },
      take: REPLY_TODOS,
      select: { id: true, name: true, firstname: true, lastname: true, service: true, status: true, createdAt: true }
    } ),
    prismadb.contact.count( { where: { ...NOT_TEST_WHERE, createdAt: { gte: since } } } ),
    prismadb.visit.count( { where: { NOT: humanTrafficWhere } } )
  ] );
  const waitingTotal = waiting.length < REPLY_TODOS ? waiting.length : await prismadb.contact.count( { where: NEEDS_REPLY_WHERE } );
  return { visits, downloads, waiting, waitingTotal, newMessages, excludedVisits };
}

const EMPTY_RECORDS = { visits: [], downloads: [], waiting: [], waitingTotal: 0, newMessages: 0, excludedVisits: 0 };

function replyTodo( contact, now ) {
  const waitingDays = Math.floor( ( now - new Date( contact.createdAt ) ) / DAY_MS );
  return {
    id: `reply-${contact.id}`,
    kind: 'reply',
    waitingDays,
    title: `Reply to ${contactName( contact )}`,
    detail: `${SERVICE_LABELS[contact.service] || 'General message'} · ${contact.status === 'read' ? 'opened, never answered' : 'not opened yet'}`,
    href: `/admin/contact?message=${contact.id}`,
    action: 'Reply'
  };
}

function countIn( sessions, from, to ) {
  const inside = sessions.filter( session => session.start >= from && session.start < to );
  return {
    sessions: inside.length,
    readDeeply: inside.filter( session => session.readDeeply ).length,
    cvTaken: inside.filter( session => session.tookCv ).length
  };
}

/**
 * Everything the Overview shows for the last `rangeDays` days, compared with the
 * `rangeDays` before. Counts only real visitors: tests, bots, seeded rows and the
 * owner's own browsing are excluded. The page still renders, empty, without a database.
 * @returns {Promise<{ databaseAvailable: boolean, overview: object }>}
 */
export async function getDashboardOverview( rangeDays = 30, now = new Date() ) {
  const since = now.getTime() - rangeDays * DAY_MS;
  const previousStart = since - rangeDays * DAY_MS;

  let databaseAvailable = true;
  let records = EMPTY_RECORDS;
  try {
    records = await withTimeout( loadRecords( new Date( since ), new Date( previousStart ) ), DATABASE_TIMEOUT_MS );
  } catch ( error ) {
    databaseAvailable = false;
    logger.warn( 'dashboard_degraded', { reason: 'database unavailable, serving empty data', error } );
  }

  const sessions = buildSessions( records.visits, records.downloads, SITE_HOST );
  const current = countIn( sessions, since, now.getTime() + 1 );
  const previous = countIn( sessions, previousStart, since );
  const inRange = sessions.filter( session => session.start >= since );
  const siteContent = await getSiteContent().then( result => result.content ).catch( () => ( { education: [], projects: [] } ) );
  const content = buildOverviewContent( siteContent );

  const overview = {
    meta: { databaseAvailable, generatedAt: now.toISOString(), rangeDays, excludedVisits: records.excludedVisits },
    todos: [
      ...records.waiting.map( contact => replyTodo( contact, now ) ),
      ...content.actionQueue.map( item => ( { id: item.id, kind: 'content', title: item.title, detail: item.detail, href: item.href, action: item.actionLabel } ) )
    ],
    numbers: {
      ...current,
      previous,
      newMessages: records.newMessages,
      waitingReplies: records.waitingTotal
    },
    daily: dailySeries( inRange, rangeDays, now ),
    sources: sourceBreakdown( inRange ),
    recent: [...inRange].sort( ( a, b ) => b.start - a.start ).slice( 0, RECENT_SESSIONS ).map( session => ( {
      startedAt: new Date( session.start ).toISOString(),
      channel: session.channel,
      device: session.device,
      journey: session.journey,
      pages: session.pages.length,
      outcome: session.outcome
    } ) )
  };

  return { databaseAvailable, overview };
}
