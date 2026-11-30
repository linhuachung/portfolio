import assert from 'node:assert/strict';
import test from 'node:test';
import * as seed from '../prisma/seed-data/site-content.js';
import { contentRuleErrors } from '../src/features/content/utils/content-rules.js';
import { educationErrors, experienceErrors, prepareExperience, projectErrors, slugify } from '../src/features/content-studio/utils/record-rules.js';
import { skillsErrors } from '../src/features/content-studio/utils/site-text-rules.js';
import { escapePattern } from '../src/features/inbox/server/contact-query.js';
import { imageTypeOf, isPdfBuffer } from '../src/features/uploads/utils/image-signature.js';
import { PASSWORD_RULES } from '../src/features/auth/utils/password-rules.js';

const related = { experiences: seed.experiences, projects: seed.projects, services: seed.services };

test( 'the stored content passes the server rules unchanged', () => {
  ['experiences', 'projects', 'services', 'education', 'skills', 'profile'].forEach( key => {
    if ( seed[key] ) {assert.deepEqual( contentRuleErrors( key, seed[key], related ), [], key );}
  } );
} );

test( 'the server refuses unsafe addresses and broken links between sections', () => {
  const [first] = seed.projects;
  assert.ok( contentRuleErrors( 'projects', [{ ...first, live: 'javascript:alert(1)' }], related ).length );
  assert.ok( contentRuleErrors( 'projects', [{ ...first, live: '//evil.example' }], related ).length );
  assert.ok( contentRuleErrors( 'projects', [{ ...first, experienceSlug: 'no-such-role' }], related ).length );
  assert.ok( contentRuleErrors( 'experiences', [], related ).length, 'at least one role' );
  // Deleting a role that still has projects is refused.
  const withoutFirstRole = seed.experiences.filter( role => role.slug !== first.experienceSlug );
  assert.ok( contentRuleErrors( 'experiences', withoutFirstRole, related ).length );
} );

test( 'a search for regex characters matches them literally', () => {
  assert.equal( escapePattern( 'a.b*(c)' ), 'a\\.b\\*\\(c\\)' );
  assert.ok( new RegExp( escapePattern( '[x]+?' ) ).test( 'say [x]+? now' ) );
} );

test( 'one skill cannot sit in two groups', () => {
  const errors = skillsErrors( [{ group: 'Frontend', items: ['React'] }, { group: 'Tools', items: ['react'] }] );
  assert.match( Object.values( errors ).join( ' ' ), /already in Frontend/ );
} );

test( 'long text is allowed: the length counters are hints only', () => {
  const [role] = seed.experiences;
  const others = seed.experiences.slice( 1 );
  assert.equal( experienceErrors( { ...role, summary: 'x'.repeat( 400 ) }, others ).summary, undefined );
  const [project] = seed.projects;
  assert.equal( projectErrors( { ...project, title: 'x'.repeat( 120 ) }, seed.experiences ).title, undefined );
  assert.equal( projectErrors( { ...project, summary: 'x'.repeat( 300 ) }, seed.experiences ).summary, undefined );
} );

test( 'education refuses a future start and repeated program names', () => {
  const [school] = seed.education;
  const next = new Date().getFullYear() + 1;
  assert.ok( educationErrors( { ...school, dates: `${next}–${next + 2}` } ).dates );
  assert.ok( educationErrors( { ...school, dates: `2020–${next + 9}` } ).dates );
  assert.deepEqual( educationErrors( school ), {} );
  const program = school.programs[0];
  const errors = educationErrors( { ...school, programs: [program, { ...program }] } );
  assert.ok( errors['program-1'] );
} );

test( 'Vietnamese đ becomes d in addresses', () => {
  assert.equal( slugify( 'Đại học Đà Nẵng' ), 'dai-hoc-da-nang' );
} );

test( 'uploads are typed by their bytes', () => {
  assert.equal( imageTypeOf( Buffer.from( [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0] ) ), 'image/png' );
  assert.equal( imageTypeOf( Buffer.from( '%PDF-1.7 not an image' ) ), null );
  assert.equal( isPdfBuffer( Buffer.from( '%PDF-1.7\n' ) ), true );
  assert.equal( isPdfBuffer( Buffer.from( '<html>%PDF-</html>' ) ), false );
} );

test( 'a space is not a password symbol', () => {
  const symbol = PASSWORD_RULES.find( rule => rule.id === 'symbol' );
  assert.equal( symbol.test( 'Abcdefgh 123' ), false );
  assert.equal( symbol.test( 'Abcdefgh!123' ), true );
} );

test( 'ending the only current role needs a confirmation that is never stored', () => {
  const current = seed.experiences.find( role => !role.end );
  const others = seed.experiences.filter( role => role !== current );
  const ended = { ...current, end: current.start };
  assert.ok( experienceErrors( ended, others, { stored: current } ).end );
  assert.equal( experienceErrors( { ...ended, _confirmNoCurrent: true }, others, { stored: current } ).end, undefined );
  assert.equal( '_confirmNoCurrent' in prepareExperience( { ...ended, _confirmNoCurrent: true }, others ), false );
  // Editing a role that was already ended asks nothing.
  assert.equal( experienceErrors( others[0], seed.experiences.filter( role => role !== others[0] && role !== current ), { stored: others[0] } ).end, undefined );
} );

test( 'with "Still studying" on, an old finished year raises nothing', () => {
  const [school] = seed.education;
  assert.equal( educationErrors( { ...school, _startYear: 2024, _endYear: 2019, _studying: true } ).dates, undefined );
  assert.ok( educationErrors( { ...school, _startYear: 2024, _endYear: 2019, _studying: false } ).dates );
} );

test( 'the byte check works on plain arrays, as in the browser', async () => {
  const { fileBytesMatch } = await import( '../src/features/uploads/utils/image-signature.js' );
  const png = new Uint8Array( [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0] );
  assert.equal( imageTypeOf( png ), 'image/png' );
  assert.equal( await fileBytesMatch( new Blob( [png] ), 'image' ), true );
  assert.equal( await fileBytesMatch( new Blob( ['just some text'] ), 'image' ), false );
  assert.equal( await fileBytesMatch( new Blob( ['%PDF-1.4'] ), 'pdf' ), true );
} );

test( 'lists are never cut when saved: contributions, stack and technologies keep every entry', async () => {
  const { cleanTechnologies, prepareProject } = await import( '../src/features/content-studio/utils/record-rules.js' );
  const many = ['React', 'TypeScript', 'Jest', 'Redux', 'Next.js', 'Node.js', 'GraphQL', 'Docker', 'AWS', 'PostgreSQL'];
  assert.equal( cleanTechnologies( many ).length, 10 );
  const [role] = seed.experiences;
  const others = seed.experiences.slice( 1 );
  const lines = Array.from( { length: 8 }, ( _, index ) => `Built part ${index + 1}` );
  const savedRole = prepareExperience( { ...role, stack: many, contributions: lines }, others );
  assert.equal( savedRole.stack.length, 10 );
  assert.equal( savedRole.contributions.length, 8 );
  assert.deepEqual( experienceErrors( savedRole, others ), {} );
  const [project] = seed.projects;
  const savedProject = prepareProject( { ...project, technologies: many, contributions: lines }, seed.projects.slice( 1 ), seed.experiences );
  assert.equal( savedProject.technologies.length, 10 );
  assert.equal( savedProject.contributions.length, 8 );
} );
