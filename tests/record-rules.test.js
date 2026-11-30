import assert from 'node:assert/strict';
import test from 'node:test';
import * as seed from '../prisma/seed-data/site-content.js';
import { blankExperience, experienceErrors, finalizeExperiences, prepareExperience, rolesEndedBy, slugify, uniqueSlug } from '../src/features/content-studio/utils/record-rules.js';

test( 'saving a stored role unchanged writes exactly what is stored', () => {
  seed.experiences.forEach( ( role, index ) => {
    const others = seed.experiences.filter( ( _, position ) => position !== index );
    assert.deepEqual( prepareExperience( role, others ), role, role.slug );
    assert.deepEqual( experienceErrors( role, others ), {}, role.slug );
  } );
} );

test( 'a new role derives its slug, dates and year, and stores catalog technology names', () => {
  const record = prepareExperience( { ...blankExperience( new Date( 2026, 10, 5 ) ), company: 'Acme Payments Ltd', role: ' Senior  Frontend Engineer ', logo: '/x.png', summary: 'Leads checkout.', contributions: ['Built checkout', ''], stack: ['reactjs', 'React', 'nextjs', 'In-house kit'] }, seed.experiences );
  assert.equal( record.slug, 'acme' );
  assert.equal( record.shortLabel, 'Acme' );
  assert.equal( record.role, 'Senior Frontend Engineer' );
  assert.equal( record.dates, 'Nov 2026–Present' );
  assert.equal( record.year, '2026' );
  assert.deepEqual( record.contributions, ['Built checkout'] );
  assert.deepEqual( record.stack, ['React', 'Next.js', 'In-house kit'] );
  assert.equal( uniqueSlug( 'NAB', ['nab', 'nab-2'] ), 'nab-3' );
  assert.equal( slugify( 'Hồ Chí Minh & Co.' ), 'ho-chi-minh-and-co' );
} );

test( 'adding a current role ends the previous one the month before, and keeps date order', () => {
  const record = prepareExperience( { ...seed.experiences[3], slug: '', shortLabel: 'Acme', company: 'Acme', start: '2026-11', end: null }, seed.experiences );
  assert.deepEqual( rolesEndedBy( record, seed.experiences ).map( item => `${item.slug} ${item.end}` ), ['nab 2026-10'] );
  const list = finalizeExperiences( [record, ...seed.experiences], record );
  assert.deepEqual( list.map( item => item.slug ), ['fpt', 'bap', 'mercatus', 'nab', 'acme'] );
  const nab = list.find( item => item.slug === 'nab' );
  assert.equal( nab.end, '2026-10' );
  assert.equal( nab.dates, 'Mar 2025–Oct 2026' );
  assert.equal( list.filter( item => !item.end ).length, 1, 'one current role' );
} );

test( 'the form refuses impossible dates and an earlier role marked current over a later one', () => {
  const nab = seed.experiences.find( item => item.slug === 'nab' );
  const others = seed.experiences.filter( item => item.slug !== 'nab' );
  assert.match( experienceErrors( { ...nab, end: '2024-01' }, others ).end, /before the start/ );
  const bap = seed.experiences.find( item => item.slug === 'bap' );
  assert.match( experienceErrors( { ...bap, end: null }, seed.experiences.filter( item => item.slug !== 'bap' ) ).end, /NAB started later/ );
  const empty = experienceErrors( blankExperience(), seed.experiences );
  assert.deepEqual( Object.keys( empty ).sort(), ['company', 'contributions', 'logo', 'role', 'shortLabel', 'stack', 'summary'] );
} );

test( 'saving a stored project unchanged writes exactly what is stored; numbers follow the order', async () => {
  const { prepareProject, projectErrors, finalizeProjects } = await import( '../src/features/content-studio/utils/record-rules.js' );
  seed.projects.forEach( ( project, index ) => {
    const others = seed.projects.filter( ( _, position ) => position !== index );
    assert.deepEqual( prepareProject( project, others, seed.experiences ), project, project.slug );
    assert.deepEqual( projectErrors( project, seed.experiences ), {}, project.slug );
  } );
  assert.deepEqual( finalizeProjects( seed.projects ), seed.projects );
  assert.deepEqual( finalizeProjects( seed.projects.slice( 1 ) ).map( item => item.number ), ['01', '02', '03', '04'] );
} );

test( 'a project gets its employer and title from its role, and its period from the pickers', async () => {
  const { blankProject, prepareProject, projectErrors } = await import( '../src/features/content-studio/utils/record-rules.js' );
  const draft = { ...blankProject(), experienceSlug: 'bap', title: 'Fleet Console', _start: '2023-03', _end: '2023-12', domain: 'Fleet management', market: 'Japan', confidentiality: 'internal', summary: 'Ops console.', contributions: ['Built the map'], technologies: ['reactjs'] };
  const record = prepareProject( draft, seed.projects, seed.experiences );
  assert.equal( record.employer, 'BAP IT Co., JSC' );
  assert.equal( record.role, 'Full-stack Developer' );
  assert.equal( record.period, 'Mar 2023–Dec 2023' );
  assert.equal( record.slug, 'fleet-console' );
  assert.deepEqual( record.technologies, ['React'] );
  assert.ok( !( '_start' in record ) && !( 'live' in record ), 'form-only keys never stored' );
  assert.match( projectErrors( { ...draft, _end: '2024-06' }, seed.experiences ).period, /ends after your role at BAP/ );
  assert.match( projectErrors( { ...draft, _ongoing: true }, seed.experiences ).period, /has ended/ );
  assert.match( projectErrors( { ...draft, confidentiality: '' }, seed.experiences ).confidentiality, /public or internal/ );
  assert.match( projectErrors( { ...draft, live: 'shop.example.com' }, seed.experiences ).live, /https/ );
} );

test( 'records other content points at cannot be deleted', async () => {
  const { experienceDeleteBlocker, projectDeleteBlocker } = await import( '../src/features/content-studio/utils/record-rules.js' );
  assert.match( projectDeleteBlocker( { slug: 'mercatus' }, seed.services ), /UI & Performance/ );
  assert.equal( projectDeleteBlocker( { slug: 'shinhan' }, seed.services ), '' );
  assert.match( experienceDeleteBlocker( { slug: 'bap' }, seed.projects ), /DroneX, Bintech/ );
} );

test( 'education: stored schools round-trip; years and program details come from the pickers', async () => {
  const { blankEducation, educationErrors, finalizeEducation, prepareEducation, prepareProgram } = await import( '../src/features/content-studio/utils/record-rules.js' );
  seed.education.forEach( ( school, index ) => {
    assert.deepEqual( prepareEducation( school, seed.education.filter( ( _, position ) => position !== index ) ), school, school.slug );
    assert.deepEqual( educationErrors( school ), {}, school.slug );
  } );
  assert.deepEqual( finalizeEducation( [...seed.education].reverse() ).map( item => item.slug ), ['open-university', 'cybersoft'] );
  const record = prepareEducation( { ...blankEducation(), school: 'Online Academy', kind: 'Certificate', logo: '/l.png', _startYear: 2024, _studying: true, programs: [{ name: 'React', credential: '', preview: '/p.png', _shape: 'landscape', _issuedMonth: '2024-10', result: '' }] }, seed.education );
  assert.equal( record.dates, '2024–Present' );
  assert.equal( record.slug, 'online-academy' );
  assert.deepEqual( record.programs[0], { name: 'React', credentialLabel: 'View certificate', preview: '/p.png', previewShape: 'landscape', issued: 'Oct 2024' } );
  assert.equal( prepareProgram( { name: 'X', preview: '/p.png', previewShape: 'landscape', _shape: 'portrait' }, 'Bachelor\'s degree' ).previewShape, undefined );
  assert.match( educationErrors( { ...blankEducation(), _startYear: 2022, _endYear: 2020 } ).dates, /before the start/ );
} );

test( 'site text sections round-trip, links come from handles, and checks name the problem', async () => {
  const rules = await import( '../src/features/content-studio/utils/site-text-rules.js' );
  assert.deepEqual( rules.prepareProfile( seed.profile ), seed.profile );
  assert.deepEqual( rules.prepareAbout( seed.about ), seed.about );
  assert.deepEqual( rules.prepareServices( seed.services ), seed.services );
  assert.deepEqual( rules.prepareSkills( seed.skills ), seed.skills );
  assert.deepEqual( rules.prepareAlsoUsed( seed.skillsAlsoUsed ), seed.skillsAlsoUsed );
  assert.deepEqual( rules.profileErrors( seed.profile ), {} );
  assert.deepEqual( rules.aboutErrors( seed.about ), {} );
  assert.deepEqual( rules.servicesErrors( seed.services, seed.projects ), {} );
  assert.deepEqual( rules.skillsErrors( seed.skills ), {} );
  assert.equal( rules.linkFrom( '@linhuachung', rules.LINK_PREFIXES.github ), 'https://github.com/linhuachung' );
  assert.equal( rules.handleOf( seed.profile.github, rules.LINK_PREFIXES.github ), 'linhuachung' );
  assert.match( rules.servicesErrors( [{ ...seed.services[0], project: 'gone' }], seed.projects )['service-0'], /project as evidence/ );
  assert.match( rules.aboutErrors( { ...seed.about, facts: [['Based in', 'A'], ['Based in', 'B']] } ).facts, /once/ );
  assert.match( rules.profileErrors( { ...seed.profile, introduction: 'x'.repeat( 200 ) } ).introduction, /one screen/ );
  const services = rules.prepareServices( [...seed.services.slice( 1 ), { ...rules.blankService(), title: 'Mobile apps', description: 'd', capabilities: ['c'], project: 'nab' }] );
  assert.deepEqual( services.map( item => `${item.number} ${item.slug}` ), ['01 ui', '02 fullstack', '03 mobile-apps'] );
  assert.deepEqual( rules.prepareSkills( [{ group: ' Front  end ', items: ['reactjs', 'React', 'ts'] }] ), [{ group: 'Front end', items: ['React', 'TypeScript'] }] );
} );
