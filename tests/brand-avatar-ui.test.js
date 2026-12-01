import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = path => readFile( new URL( `../${path}`, import.meta.url ), 'utf8' );

test( 'the header brand is the owner\'s photo in its running frame, beside the name', async () => {
  const [headerSource, mobileSource, styleSource, homeSource, resumeSource, avatarSource, contentRouteSource] = await Promise.all( [
    read( 'src/features/portfolio/components/Header/Header.jsx' ),
    read( 'src/features/portfolio/components/MobileNav/MobileNav.jsx' ),
    read( 'src/features/portfolio/styles/Navigation.styles.js' ),
    read( 'src/features/portfolio/components/HomePage/HomePage.jsx' ),
    read( 'src/features/portfolio/components/ResumeContentView/ResumeContentView.jsx' ),
    read( 'src/features/portfolio/components/ProfileAvatar/ProfileAvatar.jsx' ),
    read( 'src/app/api/content/route.js' )
  ] );

  // The header sits outside the content provider, so it hands the photo in as `src`.
  for ( const source of [headerSource, mobileSource] ) {
    assert.match( source, /<ProfileAvatar src=\{ avatar \}[^>]*\bring\b/ );
    assert.match( source, /Lin Hua Chung/ );
    assert.doesNotMatch( source, /<BrandMark/ );
  }
  assert.match( styleSource, /export const BrandMark\s*=\s*styled\(\s*Box\s*\)/ );
  assert.match( homeSource, /<ProfileAvatar/ );
  assert.match( resumeSource, /<ProfileAvatar/ );
  // The photo arrives with the server-rendered content and goes through the image optimizer:
  // no request after the page loads, and a reload reuses the cached copy.
  assert.match( avatarSource, /SiteContentContext/ );
  assert.match( avatarSource, /from 'next\/image'/ );
  assert.doesNotMatch( avatarSource, /fetch\(/ );
  assert.match( contentRouteSource, /readPublicContent/ );
  assert.match( homeSource, /<ProfileAvatar[^>]*priority/ );
} );
