import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = path => readFile( new URL( `../${path}`, import.meta.url ), 'utf8' );

test( 'overview leads with what needs the owner, then numbers, trend, sources and visitors', async () => {
  const source = await read( 'src/features/dashboard/components/DashboardPage/DashboardPage.jsx' );
  const order = ['<OverviewHeader', '<TodoList', '<KeyNumbers', '<VisitTrend', '<SourceList', '<RecentVisitors'].map( tag => source.indexOf( tag ) );
  order.forEach( index => assert.ok( index > 0 ) );
  assert.deepEqual( [...order].sort( ( a, b ) => a - b ), order );
} );

test( 'overview does not render a healthy workspace after the initial request fails', async () => {
  const source = await read( 'src/features/dashboard/components/DashboardPage/DashboardPage.jsx' );
  assert.match( source, /if\s*\(\s*!dashboardData\s*\)\s*\{\s*return/ );
} );

test( 'overview numbers use list semantics and the chart needs no chart library', async () => {
  const [numbers, trend, pkg] = await Promise.all( [
    read( 'src/features/dashboard/components/KeyNumbers/KeyNumbers.jsx' ),
    read( 'src/features/dashboard/components/VisitTrend/VisitTrend.jsx' ),
    read( 'package.json' )
  ] );
  assert.match( numbers, /NumberList component="ul"/ );
  assert.match( numbers, /NumberItem component="li"/ );
  assert.match( trend, /role="img"/ );
  assert.doesNotMatch( pkg, /chart\.js|react-chartjs-2/ );
} );

test( 'overview refreshes rarely and only while visible', async () => {
  const source = await read( 'src/features/dashboard/hooks/useDashboard/useDashboard.js' );
  assert.match( source, /5 \* 60 \* 1000/ );
  assert.match( source, /visibilityState === 'visible'/ );
} );
