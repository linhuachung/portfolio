import assert from 'node:assert/strict';
import test from 'node:test';
import * as seed from '../prisma/seed-data/site-content.js';
import { validateContentUpdate } from '../src/features/content/utils/content-shape.js';
import { MAX_PROJECT_IMAGES, galleryErrors, normalizeContent, normalizeProject, projectImages } from '../src/features/content/utils/project-gallery.js';
import { isImageBuffer } from '../src/features/uploads/utils/image-signature.js';

const legacy = { slug: 'old', title: 'Old project', media: { src: '/assets/work/a.png', alt: 'A screen', source: 'Archive', permission: 'confirmed' } };
const image = n => ( { src: `https://bucket.s3.ap-southeast-1.amazonaws.com/images/${n}.png`, alt: `Screen ${n}` } );
const withImages = images => [{ ...seed.projects[0], media: { ...seed.projects[0].media, images } }];

test( 'a single stored image reads as a one-image gallery, keeping the other media fields', () => {
  const project = normalizeProject( legacy );
  assert.deepEqual( project.media, { images: [{ src: '/assets/work/a.png', alt: 'A screen' }], source: 'Archive', permission: 'confirmed' } );
  assert.deepEqual( normalizeProject( project ), project, 'normalizing twice changes nothing' );
  assert.deepEqual( projectImages( { media: {} } ), [] );
  assert.deepEqual( normalizeContent( { about: { summary: 'x' } } ), { about: { summary: 'x' } } );
} );

test( 'the seeded projects already use the gallery shape', () => {
  seed.projects.forEach( project => {
    assert.ok( Array.isArray( project.media.images ) && project.media.images.length >= 1, project.slug );
    assert.equal( project.media.src, undefined );
  } );
} );

test( 'a gallery of up to five described images saves; a sixth is refused', () => {
  const stored = normalizeContent( { projects: [legacy] } ).projects;
  const five = withImages( [1, 2, 3, 4, 5].map( image ) );
  assert.deepEqual( validateContentUpdate( 'projects', five, seed.projects ), [] );
  assert.deepEqual( galleryErrors( [normalizeProject( legacy )] ), [] );
  assert.equal( stored[0].media.images.length, 1 );
  const six = withImages( [1, 2, 3, 4, 5, 6].map( image ) );
  assert.match( validateContentUpdate( 'projects', six, seed.projects ).join( ' ' ), new RegExp( `at most ${MAX_PROJECT_IMAGES} images` ) );
} );

test( 'every image needs a description and a safe address', () => {
  const errors = galleryErrors( withImages( [
    { src: '/assets/work/a.png', alt: '  ' },
    { src: 'javascript:alert(1)', alt: 'x' },
    { src: '//evil.example/a.png', alt: 'x' },
    { src: 'https://cdn.example/a.png', alt: 'x', onerror: 'y' }
  ] ) ).join( ' | ' );
  assert.match( errors, /image 1 needs a description/ );
  assert.match( errors, /image 2 needs an https:\/\/ or \/path image/ );
  assert.match( errors, /image 3 needs an https:\/\/ or \/path image/ );
  assert.match( errors, /image 4: unknown field onerror/ );
} );

test( 'uploads are checked by their bytes, not their declared type', () => {
  const png = Buffer.from( [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13] );
  const jpeg = Buffer.from( [0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1] );
  const webp = Buffer.concat( [Buffer.from( 'RIFF' ), Buffer.alloc( 4 ), Buffer.from( 'WEBPVP8 ' )] );
  assert.ok( isImageBuffer( png ) && isImageBuffer( jpeg ) && isImageBuffer( webp ) );
  assert.equal( isImageBuffer( Buffer.from( '<html><script>alert(1)</script></html>' ) ), false );
  assert.equal( isImageBuffer( Buffer.from( '%PDF-1.7 something' ) ), false );
  assert.equal( isImageBuffer( Buffer.alloc( 4 ) ), false );
} );
