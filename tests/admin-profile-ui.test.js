import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = path => readFile( new URL( `../${path}`, import.meta.url ), 'utf8' );

test( 'profile photo editor exposes persistent upload and remove actions', async () => {
  const source = await read( 'src/features/uploads/components/ImageUpload/ImageUpload.jsx' );

  assert.match( source, /Profile Photo/ );
  assert.match( source, /Upload Photo/ );
  assert.match( source, /Replace Photo/ );
  assert.match( source, /Remove Photo/ );
  assert.match( source, /aria-live="polite"/ );
} );

test( 'profile file removal control has an accessible name', async () => {
  const source = await read( 'src/features/uploads/components/FileUpload/FileUpload.jsx' );

  assert.match( source, /aria-label="Remove CV file"/ );
} );

test( 'profile page opens with a social-style header: random cover and the saved photo', async () => {
  const [page, hero] = await Promise.all( [
    read( 'src/features/profile/components/ProfilePage/ProfilePage.jsx' ),
    read( 'src/features/profile/components/ProfileHero/ProfileHero.jsx' )
  ] );

  assert.match( page, /StudioPage/ );
  assert.match( page, /<ProfileHero/ );
  assert.match( page, /Unsaved changes/ );
  assert.match( hero, /picsum\.photos\/seed\// );
  assert.match( hero, /onError=\{ \(\) => setCoverFailed\( true \) \}/, 'a failed photo falls back to the plain cover' );
  assert.match( hero, /src=\{ profile\.avatar \|\| undefined \}/ );
} );

test( 'profile values read as words, not form codes', async () => {
  const { fileNameFromUrl, formatLocation, formatPhone } = await import( '../src/features/profile/utils/profile-display.js' );
  assert.equal( formatLocation( { addressCountry: 'vietnam', addressCity: 'ho-chi-minh' } ), 'Ho Chi Minh City, Vietnam' );
  assert.equal( formatPhone( '+84|0849966277' ), '+84 0849966277' );
  assert.equal( fileNameFromUrl( 'https://bucket.s3.amazonaws.com/resume/CV_1767412273827_CV_Owner.pdf' ), 'CV_Owner.pdf' );
} );

test( 'profile view is read-only text while edit mode mounts editable fields', async () => {
  const [pageSource, viewSource, styleSource] = await Promise.all( [
    read( 'src/features/profile/components/ProfilePage/ProfilePage.jsx' ),
    read( 'src/features/profile/components/ProfileReadOnlyView/ProfileReadOnlyView.jsx' ),
    read( 'src/features/profile/styles/Profile.styles.js' )
  ] );

  assert.match( pageSource, /ProfileReadOnlyView/ );
  assert.match( pageSource, /ProfileReadOnlyView\s+profile=\{\s*originalData/ );
  assert.match( pageSource, /isEditMode\s*\?\s*\(/ );
  assert.doesNotMatch( pageSource, /disabled=\{\s*!isEditMode\s*\}/ );
  assert.match( styleSource, /ProfileReadOnlyRoot[\s\S]*cursor:\s*'default'/ );
  assert.match( viewSource, /Profile photo/ );
  assert.match( viewSource, /SectionHeading component="h2">Links/ );
  assert.ok( viewSource.includes( '/admin/site-text' ), 'public links are edited in one place' );
  assert.doesNotMatch( viewSource, /TextField|InputField|TextareaField|Button|IconButton|onClick/ );
  assert.doesNotMatch( viewSource, /profileInitial/ );
} );

test( 'profile form drafts do not mutate persisted view data', async () => {
  const { cloneProfileData } = await import( '../src/features/profile/utils/profile-data.js' );
  const persisted = {
    name: 'Lin Hua Chung',
    socialLinks: [{ type: 'github', url: 'https://github.com/linhuachung', order: 0 }]
  };
  const draft = cloneProfileData( persisted );

  draft.name = 'Changed Name';
  draft.socialLinks[0].url = 'https://example.com/changed';

  assert.equal( persisted.name, 'Lin Hua Chung' );
  assert.equal( persisted.socialLinks[0].url, 'https://github.com/linhuachung' );
} );

test( 'profile form preserves every stored social link', async () => {
  const { mergeSocialLinks } = await import( '../src/features/profile/utils/social-links.js' );
  const merged = mergeSocialLinks( [
    { type: 'github', url: 'https://github.com/linhuachung', order: 0 },
    { type: 'linkedin', url: 'https://linkedin.com/in/linhuachung', order: 1 }
  ], [{ type: 'github', url: '', order: 0 }] );

  assert.deepEqual( merged.map( link => link.type ), ['github', 'linkedin'] );
} );

test( 'content review pages render visual record identities', async () => {
  const sources = await Promise.all( [
    read( 'src/features/content-studio/components/WorkStudioPage/WorkStudioPage.jsx' ),
    read( 'src/features/content-studio/components/EducationStudioPage/EducationStudioPage.jsx' )
  ] );

  sources.forEach( source => assert.match( source, /RecordAvatar/ ) );
} );
