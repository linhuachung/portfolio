import assert from 'node:assert/strict';
import test from 'node:test';
import { withoutHidden } from '../src/features/content/utils/visibility.js';
import { contentRuleErrors } from '../src/features/content/utils/content-rules.js';

const content = {
  experiences: [{ slug: 'a' }, { slug: 'b', hidden: true }],
  projects: [
    { slug: 'p1', experienceSlug: 'a' },
    { slug: 'p2', experienceSlug: 'a', hidden: true },
    { slug: 'p3', experienceSlug: 'b' }
  ],
  services: [{ slug: 's' }]
};

test( 'the public site leaves out hidden projects and every project of a hidden company', () => {
  const shown = withoutHidden( content );
  assert.deepEqual( shown.experiences.map( role => role.slug ), ['a'] );
  assert.deepEqual( shown.projects.map( project => project.slug ), ['p1'] );
  assert.equal( shown.services, content.services );
} );

test( 'records saved before the field existed stay on the site', () => {
  const shown = withoutHidden( { experiences: [{ slug: 'a' }], projects: [{ slug: 'p', experienceSlug: 'a' }] } );
  assert.equal( shown.projects.length, 1 );
} );

test( 'at least one role stays on the public site', () => {
  const roles = [{ slug: 'a', start: '2020-01', end: '2021-01', hidden: true }];
  assert.ok( contentRuleErrors( 'experiences', roles ).some( error => /at least one role on the public site/.test( error ) ) );
  assert.ok( !contentRuleErrors( 'experiences', [{ ...roles[0], hidden: undefined }] ).some( error => /public site/.test( error ) ) );
} );

test( 'a role or project can be hidden even before any stored entry has the field', async () => {
  const { validateContentUpdate } = await import( '../src/features/content/utils/content-shape.js' );
  const stored = [{ slug: 'p', title: 'P' }];
  assert.deepEqual( validateContentUpdate( 'projects', [{ slug: 'p', title: 'P', hidden: true }], stored ), [] );
  assert.deepEqual( validateContentUpdate( 'experiences', [{ slug: 'p', title: 'P', hidden: true }], stored ), [] );
  assert.ok( validateContentUpdate( 'projects', [{ slug: 'p', title: 'P', hidden: 'yes' }], stored ).length > 0 );
  assert.ok( validateContentUpdate( 'education', [{ slug: 'p', title: 'P', hidden: true }], stored ).length > 0 );
} );
