import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

async function routeFiles( directory ) {
  const entries = await fs.readdir( directory, { withFileTypes: true } );
  const nested = await Promise.all( entries.map( entry => {
    const target = path.join( directory, entry.name );
    if ( entry.isDirectory() ) {return routeFiles( target );}
    return entry.name === 'route.js' ? [target] : [];
  } ) );
  return nested.flat();
}

test( 'every non-login admin API verifies authorization inside the route', async () => {
  const root = path.join( process.cwd(), 'src', 'app', 'api', 'admin' );
  const files = await routeFiles( root );
  const publicAuthRoutes = [
    path.join( root, 'auth', 'login', 'route.js' ),
    path.join( root, 'auth', 'refresh', 'route.js' ),
    // Only clears cookies, so it must work after the access token has expired.
    path.join( root, 'auth', 'logout', 'route.js' )
  ];
  const unprotected = [];

  for ( const file of files.filter( item => !publicAuthRoutes.includes( item ) ) ) {
    const source = await fs.readFile( file, 'utf8' );
    if ( !source.includes( 'verifyAuth' ) ) {unprotected.push( path.relative( process.cwd(), file ) );}
  }

  assert.deepEqual( unprotected, [] );
} );

test( 'public telemetry never posts into the admin API namespace', async () => {
  const source = await fs.readFile( path.join( process.cwd(), 'src', 'features', 'analytics', 'api', 'tracking.js' ), 'utf8' );
  assert.equal( source.includes( '/api/admin/' ), false );
  await fs.access( path.join( process.cwd(), 'src', 'app', 'api', 'user', 'analytics', 'visit', 'route.js' ) );
  await fs.access( path.join( process.cwd(), 'src', 'app', 'api', 'user', 'analytics', 'cv-download', 'route.js' ) );
} );

test( 'email tracking pixels use public user routes', async () => {
  const source = await fs.readFile( path.join( process.cwd(), 'src', 'server', 'email', 'email-config.js' ), 'utf8' );
  assert.equal( source.includes( '/api/admin/' ), false );
  await fs.access( path.join( process.cwd(), 'src', 'app', 'api', 'user', 'contact', '[id]', 'track-email', 'route.js' ) );
  await fs.access( path.join( process.cwd(), 'src', 'app', 'api', 'user', 'contact', '[id]', 'replies', '[replyId]', 'track-open', 'route.js' ) );
} );

test( 'the public profile never exposes contact details', async () => {
  const { formatUserData } = await import( '../src/features/profile/server/user-formatter.js' );
  const owner = { id: 'x', name: 'Owner', email: 'owner@example.com', phone: '123', addressCountry: 'VN', addressCity: 'HCM', address: 'Street', socialLinks: [] };
  const profile = formatUserData( owner, false );
  for ( const field of ['email', 'phone', 'addressCountry', 'addressCity', 'address'] ) {
    assert.equal( profile[field], undefined, `${field} must stay private` );
  }

  const route = await fs.readFile( path.join( process.cwd(), 'src', 'app', 'api', 'user', 'profile', 'route.js' ), 'utf8' );
  assert.equal( route.includes( 'searchParams' ), false, 'the public profile ignores query flags' );
} );

test( 'the running site reads content through the API, never from a file in the code', async () => {
  const offenders = [];
  const walk = async directory => {
    for ( const entry of await fs.readdir( directory, { withFileTypes: true } ) ) {
      const target = path.join( directory, entry.name );
      if ( entry.isDirectory() ) {await walk( target );}
      else if ( /\.(js|jsx|mjs)$/.test( entry.name ) ) {
        const source = await fs.readFile( target, 'utf8' );
        if ( /seed-data\/site-content|content\/public-content/.test( source ) ) {offenders.push( path.relative( process.cwd(), target ) );}
      }
    }
  };
  await walk( path.join( process.cwd(), 'src' ) );
  assert.deepEqual( offenders, [] );

  const layout = await fs.readFile( path.join( process.cwd(), 'src', 'app', '(user)', 'layout.jsx' ), 'utf8' );
  assert.match( layout, /fetchSiteContent/ );
  const fetcher = await fs.readFile( path.join( process.cwd(), 'src', 'features', 'content', 'server', 'fetch-site-content.js' ), 'utf8' );
  // Pages and /api/content share one database read; pages never call their own site over HTTP
  // (that failed behind Vercel's deployment protection).
  assert.match( fetcher, /readPublicContent/ );
  assert.match( fetcher, /CONTENT_TAG/ );
  assert.doesNotMatch( fetcher, /\bfetch\(/ );
  const apiRoute = await fs.readFile( path.join( process.cwd(), 'src', 'app', 'api', 'content', 'route.js' ), 'utf8' );
  assert.match( apiRoute, /readPublicContent/ );
} );
