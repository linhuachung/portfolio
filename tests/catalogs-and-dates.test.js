import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import * as seed from '../prisma/seed-data/site-content.js';
import { DEGREE_KINDS, FACT_LABELS, IMAGE_KINDS, MARKETS, evidenceRoleFor, imageKindOf, marketCodes, mediaLabel } from '../src/features/catalogs/places-and-kinds.js';
import { TECHNOLOGIES, canonicalTechnology, findTechnology, normalizeTechnology, sameTechnology } from '../src/features/catalogs/technologies.js';
import { monthLabel, monthRange, parseMonthLabel, parseMonthRange, parseYearRange, previousMonth, yearRangeText } from '../src/features/content/utils/dates.js';
import { buildCareerTimeline, leadRole, skillRoles } from '../src/features/portfolio/utils/career.js';

const usedTechnologies = [...new Set( [
  ...seed.experiences.flatMap( item => item.stack ),
  ...seed.projects.flatMap( item => item.technologies ),
  ...seed.skills.flatMap( group => group.items ),
  ...seed.skillsAlsoUsed
] )];

test( 'catalog ids, names and search terms never collide', () => {
  const ids = TECHNOLOGIES.map( item => item.id );
  assert.equal( new Set( ids ).size, ids.length, 'unique ids' );
  const owners = new Map();
  TECHNOLOGIES.forEach( entry => [entry.name, ...entry.aliases].forEach( term => {
    const key = normalizeTechnology( term );
    assert.ok( !owners.has( key ) || owners.get( key ) === entry.name, `"${term}" belongs to ${owners.get( key )} and ${entry.name}` );
    owners.set( key, entry.name );
  } ) );
  assert.ok( TECHNOLOGIES.length >= 150 );
} );

test( 'every technology already on the site keeps its exact stored name', () => {
  usedTechnologies.forEach( name => assert.equal( canonicalTechnology( name ), name, name ) );
  assert.equal( canonicalTechnology( 'ReactJS' ), 'React' );
  assert.equal( canonicalTechnology( 'nextjs' ), 'Next.js' );
  assert.equal( canonicalTechnology( '  Some   in-house tool ' ), 'Some in-house tool', 'custom values are kept, tidied' );
  assert.ok( sameTechnology( 'Node', 'Node.js' ) );
} );

test( 'every catalog icon exists in SkillIcon, and old icon names still resolve to the same icon', async () => {
  const brand = await readFile( 'src/features/portfolio/components/SkillIcon/brand-icons.jsx', 'utf8' );
  const iconKeys = new Set( [...brand.matchAll( /^ {2}'([^']+)':/gm )].map( match => match[1] ).concat( ['Responsive UI', 'Accessibility', 'REST APIs'] ) );
  TECHNOLOGIES.filter( item => item.icon ).forEach( item => assert.ok( iconKeys.has( item.icon ), `${item.name} → ${item.icon}` ) );
  iconKeys.forEach( key => assert.equal( findTechnology( key )?.icon, key, `${key} keeps its icon` ) );
} );

test( 'markets, kinds and fact labels cover the stored values; the stats line reads as before', () => {
  seed.projects.forEach( project => assert.ok( MARKETS.some( market => market.name === project.market ), project.market ) );
  assert.deepEqual( marketCodes( seed.projects.map( project => project.market ) ), ['AU', 'US/CA', 'JP', 'VN'] );
  assert.deepEqual( marketCodes( ['Japan', 'Atlantis'] ), ['JP', 'Atlantis'], 'a custom market still shows' );
  seed.education.forEach( item => assert.ok( DEGREE_KINDS.includes( item.kind ), item.kind ) );
  seed.about.facts.forEach( ( [label] ) => assert.ok( FACT_LABELS.includes( label ), label ) );
} );

test( 'image labels are the image kind and rebuild exactly', () => {
  seed.projects.forEach( ( { media } ) => {
    const kind = imageKindOf( media.label );
    assert.ok( IMAGE_KINDS.some( item => item.value === kind ), kind );
    assert.equal( mediaLabel( kind ), media.label );
    assert.equal( 'permission' in media, false );
    assert.equal( evidenceRoleFor( kind ), media.evidenceRole );
  } );
} );

test( 'stored date strings round-trip through the picker values', () => {
  seed.experiences.forEach( item => {
    assert.equal( monthRange( item.start, item.end ), item.dates, item.slug );
    assert.equal( monthLabel( item.start ).slice( -4 ), item.year );
  } );
  seed.projects.forEach( item => {
    const range = parseMonthRange( item.period );
    assert.ok( range, item.period );
    assert.equal( monthRange( range.start, range.end ), item.period );
  } );
  seed.education.forEach( item => {
    const range = parseYearRange( item.dates );
    assert.ok( range, item.dates );
    assert.equal( yearRangeText( range.start, range.end ), item.dates );
  } );
  assert.deepEqual( parseMonthRange( 'Mar 2025 - Present' ), { start: '2025-03', end: null } );
  assert.deepEqual( parseYearRange( '2020—Present' ), { start: 2020, end: null } );
  assert.equal( parseMonthRange( 'sometime in 2020' ), null );
  assert.equal( parseMonthLabel( 'September 2021' ), '2021-09' );
  assert.equal( previousMonth( '2025-01' ), '2024-12' );
} );

test( 'with no current role the site leads with the latest one and stops saying Present', () => {
  const ended = seed.experiences.map( item => ( item.end ? item : { ...item, end: '2025-10' } ) );
  const career = buildCareerTimeline( ended, seed.projects, new Date( 2026, 10, 1 ) );
  assert.equal( career.lead.slug, 'nab' );
  assert.equal( career.lead.isCurrent, false );
  assert.equal( career.endLabel, 'Oct 2025' );
  assert.equal( buildCareerTimeline( seed.experiences, seed.projects ).endLabel, 'Present' );
  assert.equal( leadRole( [] ), undefined );
} );

test( 'skills credit employers whatever spelling the stack uses', () => {
  const experiences = seed.experiences.map( item => ( item.slug === 'nab' ? { ...item, stack: item.stack.map( name => ( name === 'React' ? 'ReactJS' : name ) ) } : item ) );
  const { roles } = buildCareerTimeline( experiences, [] );
  assert.ok( skillRoles( 'React', roles, [] ).some( role => role.slug === 'nab' ) );
} );
