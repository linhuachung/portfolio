import assert from 'node:assert/strict';
import test from 'node:test';
import { buildOverviewContent } from '../src/features/dashboard/utils/overview.js';

const fixtures = {
  education: [{ slug: 'school', programs: [{ name: 'Computer Science', credential: '/degree.pdf' }, { name: 'Course' }] }],
  projects: [
    { slug: 'public', media: {} },
    // Old records may still carry a publication field; it no longer asks for anything.
    { slug: 'older', media: { permission: 'needs-review' } }
  ]
};

test( 'content checks surface missing credentials, and images never wait for a decision', () => {
  const { actionQueue } = buildOverviewContent( fixtures );
  assert.deepEqual( actionQueue.map( item => item.id ), ['missing-credentials'] );
  assert.equal( actionQueue[0].href, '/admin/education' );
} );

test( 'content checks stay empty when nothing needs a decision', () => {
  const { actionQueue } = buildOverviewContent( {
    education: [{ programs: [{ credential: '/x.pdf' }] }],
    projects: [{ media: {} }]
  } );
  assert.equal( actionQueue.length, 0 );
} );
