import prismadb from '@/server/db';
import { HttpError } from '@/server/http';
import { withTimeout } from '@/server/utils';
import STATUS_CODES from '@/shared/constants/status';
import { CONTENT_KEYS, validateContentUpdate } from '../utils/content-shape';
import { normalizeContent } from '../utils/project-gallery';
import { RELATED_SECTIONS, contentRuleErrors } from '../utils/content-rules';
import { logger } from '@/server/observability';

const DATABASE_TIMEOUT_MS = 4000;

// The last complete copy read from the database. When the database stops answering,
// the site keeps serving this instead of an empty page.
let lastGood = null;

async function readAll() {
  const rows = await withTimeout( prismadb.siteContent.findMany( { select: { key: true, data: true, updatedAt: true } } ), DATABASE_TIMEOUT_MS );
  const content = normalizeContent( Object.fromEntries( rows.filter( row => CONTENT_KEYS.includes( row.key ) ).map( row => [row.key, row.data] ) ) );
  const missing = CONTENT_KEYS.filter( key => content[key] === undefined );
  if ( missing.length ) {throw new HttpError( STATUS_CODES.SERVICE_UNAVAILABLE, `Site content is missing: ${missing.join( ', ' )}` );}
  const updatedAt = rows.reduce( ( latest, row ) => ( row.updatedAt > latest ? row.updatedAt : latest ), new Date( 0 ) );
  return { content, updatedAt: updatedAt.toISOString() };
}

/**
 * Every public content section. Falls back to the last complete copy when the
 * database fails; throws only when there has never been one.
 * @returns {Promise<{ content: object, updatedAt: string, stale: boolean }>}
 */
export async function getSiteContent() {
  try {
    lastGood = await readAll();
    return { ...lastGood, stale: false };
  } catch ( error ) {
    if ( lastGood ) {
      logger.warn( 'site_content_stale', { reason: 'database unavailable, serving the last good copy', error } );
      return { ...lastGood, stale: true };
    }
    throw error instanceof HttpError ? error : new HttpError( STATUS_CODES.SERVICE_UNAVAILABLE, 'Site content is unavailable' );
  }
}

/** The version of one section: its last save time, sent back on the next save. */
export async function getSectionVersion( key ) {
  const row = await prismadb.siteContent.findUnique( { where: { key }, select: { updatedAt: true } } );
  return row?.updatedAt?.toISOString() || null;
}

/**
 * Replaces one section after checking it keeps the stored shape and its meaning. With `version`
 * (the save time the editor loaded), a section saved elsewhere since then is refused with 409.
 */
export async function updateSiteContent( key, data, version ) {
  if ( !CONTENT_KEYS.includes( key ) ) {throw new HttpError( STATUS_CODES.NOT_FOUND, 'Unknown content section' );}
  const current = await prismadb.siteContent.findUnique( { where: { key } } );
  if ( !current ) {throw new HttpError( STATUS_CODES.NOT_FOUND, 'Content section not found. Run npm run content:import.' );}
  if ( version && current.updatedAt.toISOString() !== version ) {
    throw new HttpError( STATUS_CODES.CONFLICT, 'This section was changed in another tab or on another device. Reload the page to get the latest, then make your change again.' );
  }

  // Projects stored in the older one-image shape are compared in the gallery shape the editor sends.
  const stored = key === 'projects' ? normalizeContent( { projects: current.data } ).projects : current.data;
  const errors = validateContentUpdate( key, data, stored );
  if ( !errors.length ) {
    const related = {};
    for ( const other of RELATED_SECTIONS[key] || [] ) {
      const row = await prismadb.siteContent.findUnique( { where: { key: other }, select: { data: true } } );
      if ( row ) {related[other] = other === 'projects' ? normalizeContent( { projects: row.data } ).projects : row.data;}
    }
    errors.push( ...contentRuleErrors( key, data, related ) );
  }
  if ( errors.length ) {throw new HttpError( STATUS_CODES.BAD_REQUEST, errors.join( '; ' ) );}

  const saved = await prismadb.siteContent.update( { where: { key }, data: { data } } );
  if ( lastGood ) {lastGood = { ...lastGood, content: { ...lastGood.content, [key]: saved.data }, updatedAt: saved.updatedAt.toISOString() };}
  return { key, data: saved.data, updatedAt: saved.updatedAt.toISOString() };
}
