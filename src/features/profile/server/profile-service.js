import prismadb from '@/server/db';
import { HttpError } from '@/server/http';
import { withTimeout } from '@/server/utils';
import STATUS_CODES from '@/shared/constants/status';
import { prepareSocialLinksForDB } from '../utils/social-links';
import { formatUserData, normalizeOptionalField, normalizeStats } from './user-formatter';

const DATABASE_TIMEOUT_MS = 3500;
const WITH_SOCIAL_LINKS = { socialLinks: { orderBy: { order: 'asc' } } };
const OPTIONAL_FIELDS = ['avatar', 'bio', 'phone', 'title', 'greeting', 'bioParagraph', 'cvPath', 'addressCountry', 'addressCity', 'address'];
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/;
// A stored address is an https link or a path on this site; anything else (javascript:, //host) is refused.
const ADDRESS = /^(https:\/\/[^\s"'<>]+|\/(?!\/)[^\s"'<>]*)$/;

/** Field errors for a profile update, before anything is written. */
export function profileErrors( body ) {
  const errors = {};
  if ( body.email !== undefined && !EMAIL.test( String( body.email ).trim() ) ) {errors.email = 'Enter a valid email address.';}
  if ( body.name !== undefined && !String( body.name ).trim() ) {errors.name = 'Enter your name.';}
  ['avatar', 'cvPath'].forEach( field => {
    const value = body[field];
    if ( typeof value === 'string' && value.trim() && !ADDRESS.test( value.trim() ) ) {errors[field] = 'Use an uploaded file or an https link.';}
  } );
  if ( Array.isArray( body.socialLinks ) && body.socialLinks.some( link => link?.url?.trim() && !ADDRESS.test( link.url.trim() ) ) ) {
    errors.socialLinks = 'Every link must start with https://.';
  }
  return errors;
}

// The portfolio has a single owner record.
async function findOwner( options ) {
  const owner = await prismadb.user.findFirst( options );
  if ( !owner ) {throw new HttpError( STATUS_CODES.NOT_FOUND, 'User not found' );}
  return owner;
}

/** The owner's avatar address, or '' (also when the database does not answer). Public. */
export async function getOwnerAvatar() {
  try {
    const owner = await withTimeout( prismadb.user.findFirst( { select: { avatar: true } } ), DATABASE_TIMEOUT_MS );
    return owner?.avatar || '';
  } catch {
    return '';
  }
}

/** Full profile for the admin editor, private fields included. */
export async function getAdminProfile() {
  const owner = await withTimeout( findOwner( { include: WITH_SOCIAL_LINKS } ), DATABASE_TIMEOUT_MS );
  return formatUserData( owner, true );
}

/** Public profile for the site: no email, phone or address, whatever the query string says. */
export async function getPublicProfile() {
  const owner = await findOwner( { include: WITH_SOCIAL_LINKS } );
  const profile = formatUserData( owner, false );
  profile.socialLinks = profile.socialLinks.filter( link => link.url && link.url.trim() !== '' );
  return profile;
}

/**
 * Updates the owner profile. Omitted fields keep their value, empty strings
 * clear optional fields, and `socialLinks` (when an array) replaces the list.
 */
export async function updateAdminProfile( body ) {
  const errors = profileErrors( body );
  const [field] = Object.keys( errors );
  if ( field ) {throw new HttpError( STATUS_CODES.BAD_REQUEST, errors[field] );}
  const owner = await findOwner();
  const data = {
    email: body.email?.trim() || owner.email,
    name: body.name?.trim() || owner.name,
    stats: body.stats !== undefined ? normalizeStats( body.stats, owner.stats ) : owner.stats
  };
  for ( const field of OPTIONAL_FIELDS ) {data[field] = normalizeOptionalField( body[field], owner[field] );}

  // One transaction: a failure part-way never leaves the profile without its links.
  const writes = [prismadb.user.update( { where: { id: owner.id }, data } )];
  if ( Array.isArray( body.socialLinks ) ) {
    const links = prepareSocialLinksForDB( body.socialLinks, owner.id );
    writes.push( prismadb.socialLink.deleteMany( { where: { userId: owner.id } } ) );
    if ( links.length > 0 ) {writes.push( prismadb.socialLink.createMany( { data: links } ) );}
  }
  await prismadb.$transaction( writes );

  const updated = await prismadb.user.findUnique( { where: { id: owner.id }, include: WITH_SOCIAL_LINKS } );
  return formatUserData( updated, true );
}
