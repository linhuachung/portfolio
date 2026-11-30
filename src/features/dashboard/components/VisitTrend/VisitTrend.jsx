'use client';

import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import { SectionHead, SectionNote, SectionTitle } from '../../styles/Overview.styles';
import { Bar, BarColumn, Bars, CvMark, Legend, Plot, ScaleLabel, Axis } from './VisitTrend.styles';

const dateFormatter = new Intl.DateTimeFormat( 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' } );
const formatDay = date => dateFormatter.format( new Date( `${date}T00:00:00Z` ) );

export default function VisitTrend( { daily = [] } ) {
  const peak = Math.max( 1, ...daily.map( day => day.sessions ) );
  const total = daily.reduce( ( sum, day ) => sum + day.sessions, 0 );
  const cvDays = daily.filter( day => day.cv > 0 ).length;
  const labels = daily.length ? [daily[0], daily[Math.floor( daily.length / 2 )], daily[daily.length - 1]] : [];

  return (
    <Box component="section" aria-labelledby="trend-title">
      <SectionHead>
        <SectionTitle component="h2" id="trend-title">Visits per day</SectionTitle>
        <Legend component="p">
          <Box component="span" data-key="visit" />
          Visits
          <Box component="span" data-key="cv" />
          CV taken
        </Legend>
      </SectionHead>
      <Plot role="img" aria-label={ `${total} visits over ${daily.length} days, busiest day ${peak}. The CV was taken on ${cvDays} of those days.` }>
        <ScaleLabel component="span" aria-hidden="true">{ peak }</ScaleLabel>
        <Bars aria-hidden="true">
          { daily.map( day => (
            <Tooltip
              key={ day.date }
              title={ `${formatDay( day.date )}: ${day.sessions} ${day.sessions === 1 ? 'visit' : 'visits'}${day.cv ? `, CV taken ${day.cv}×` : ''}` }
              placement="top"
              disableInteractive
            >
              <BarColumn>
                { day.cv > 0 && <CvMark /> }
                <Bar sx={ { height: `${( day.sessions / peak ) * 100}%` } } data-empty={ day.sessions === 0 || undefined } />
              </BarColumn>
            </Tooltip>
          ) ) }
        </Bars>
      </Plot>
      <Axis aria-hidden="true">
        { labels.map( day => <SectionNote component="span" key={ day.date }>{ formatDay( day.date ) }</SectionNote> ) }
      </Axis>
    </Box>
  );
}
