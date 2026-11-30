import { createHmac, timingSafeEqual } from 'node:crypto';

// The owner's-browser marker (INTERNAL_COOKIE) is signed: "<issued>.<hmac>". A visitor who sets
// the cookie by hand cannot forge the signature, so they cannot file their contact message as a
// hidden test or drop out of the visitor counts. Signed with the refresh secret (server only).

const secret = () => process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
const sign = issued => createHmac( 'sha256', secret() ).update( `internal-mark:${issued}` ).digest( 'base64url' );

/** A new signed marker, set at admin sign-in. */
export function createInternalMark( now = Date.now() ) {
  if ( !secret() ) {throw new Error( 'JWT secret is not configured' );}
  const issued = String( Math.floor( now / 1000 ) );
  return `${issued}.${sign( issued )}`;
}

/** True only for a marker this server signed. Any other value (including the old "1") is false. */
export function isInternalMark( value ) {
  if ( typeof value !== 'string' || !secret() ) {return false;}
  const [issued, signature, extra] = value.split( '.' );
  if ( extra !== undefined || !/^\d{1,12}$/.test( issued || '' ) || !signature ) {return false;}
  const expected = Buffer.from( sign( issued ) );
  const given = Buffer.from( signature );
  return expected.length === given.length && timingSafeEqual( expected, given );
}
