import assert from 'node:assert/strict';
import test from 'node:test';
import { parseDashboardRange } from '../src/features/dashboard/server/dashboard-query.js';

test( 'dashboard range only accepts 7, 30 or 90 days', () => {
  assert.equal( parseDashboardRange( new URLSearchParams() ), 30 );
  assert.equal( parseDashboardRange( new URLSearchParams( 'range=7' ) ), 7 );
  assert.equal( parseDashboardRange( new URLSearchParams( 'range=90' ) ), 90 );
  assert.equal( parseDashboardRange( new URLSearchParams( 'range=365' ) ), 30 );
  assert.equal( parseDashboardRange( new URLSearchParams( 'range=abc' ) ), 30 );
} );
