import assert from 'node:assert/strict';
import test from 'node:test';
import { moveItem } from '../src/features/content-studio/hooks/useDragReorder/useDragReorder.js';

test( 'dropping an entry puts it where it was dropped and keeps the rest in order', () => {
  const list = ['a', 'b', 'c', 'd'];
  assert.deepEqual( moveItem( list, 0, 2 ), ['b', 'c', 'a', 'd'] );
  assert.deepEqual( moveItem( list, 3, 0 ), ['d', 'a', 'b', 'c'] );
  assert.deepEqual( moveItem( list, 1, 2 ), ['a', 'c', 'b', 'd'] );
  // The original list is never changed.
  assert.deepEqual( list, ['a', 'b', 'c', 'd'] );
} );

test( 'a drop on the same place or outside the list changes nothing', () => {
  const list = ['a', 'b', 'c'];
  assert.equal( moveItem( list, 1, 1 ), list );
  assert.equal( moveItem( list, 0, 3 ), list );
  assert.equal( moveItem( list, 0, -1 ), list );
} );
