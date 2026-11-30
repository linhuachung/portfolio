import assert from 'node:assert/strict';
import test from 'node:test';
import * as seed from '../prisma/seed-data/site-content.js';
import { CONTENT_KEYS, validateContentUpdate } from '../src/features/content/utils/content-shape.js';

test( 'every seeded section validates against itself', () => {
  CONTENT_KEYS.forEach( key => assert.deepEqual( validateContentUpdate( key, seed[key], seed[key] ), [], key ) );
} );

test( 'editors may change words, add entries and remove optional fields', () => {
  const experiences = structuredClone( seed.experiences );
  experiences[0].summary = 'New summary';
  experiences.push( { ...experiences[1], slug: 'new-role' } );
  delete experiences[1].teamSize;
  assert.deepEqual( validateContentUpdate( 'experiences', experiences, seed.experiences ), [] );

  const projects = structuredClone( seed.projects );
  projects[0].client = 'A client';
  assert.deepEqual( validateContentUpdate( 'projects', projects, seed.projects ), [], 'a null field may become text' );
} );

test( 'editors cannot add unknown fields, change types or use unknown sections', () => {
  const profile = { ...seed.profile, script: '<script>' };
  assert.match( validateContentUpdate( 'profile', profile, seed.profile )[0], /profile\.script is not a known field/ );

  const skills = structuredClone( seed.skills );
  skills[0].items = 'React';
  assert.match( validateContentUpdate( 'skills', skills, seed.skills )[0], /skills\[0\]\.items must be a list/ );

  assert.match( validateContentUpdate( 'secrets', {}, {} )[0], /not a content section/ );
  assert.match( validateContentUpdate( 'about', 'text', seed.about )[0], /must be a group of fields/ );
} );
