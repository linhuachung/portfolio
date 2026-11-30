'use client';

import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { SectionHead, SectionNote, SectionTitle } from '../../styles/Overview.styles';
import { Outcome, VisitorTable } from './RecentVisitors.styles';

const whenFormatter = new Intl.DateTimeFormat( 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' } );

export default function RecentVisitors( { visits = [], excludedVisits = 0 } ) {
  return (
    <Box component="section" aria-labelledby="recent-title">
      <SectionHead>
        <SectionTitle component="h2" id="recent-title">Recent visitors</SectionTitle>
        { excludedVisits > 0 && (
          <SectionNote component="p">
            Not counting
            { ' ' }
            { excludedVisits.toLocaleString( 'en' ) }
            { ' ' }
            test and local visits
          </SectionNote>
        ) }
      </SectionHead>
      { visits.length ? (
        <VisitorTable role="region" aria-labelledby="recent-title" tabIndex={ 0 }>
          <Table size="small" aria-labelledby="recent-title">
            <TableHead>
              <TableRow>
                <TableCell>When</TableCell>
                <TableCell>From</TableCell>
                <TableCell>Device</TableCell>
                <TableCell>What they read</TableCell>
                <TableCell align="right">Pages</TableCell>
                <TableCell>Result</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              { visits.map( visit => (
                <TableRow key={ `${visit.startedAt}-${visit.channel}` }>
                  <TableCell data-mono>{ whenFormatter.format( new Date( visit.startedAt ) ) }</TableCell>
                  <TableCell>{ visit.channel }</TableCell>
                  <TableCell data-muted>{ visit.device }</TableCell>
                  <TableCell data-journey>{ visit.journey.join( ' → ' ) || '—' }</TableCell>
                  <TableCell align="right" data-mono>{ visit.pages || '—' }</TableCell>
                  <TableCell><Outcome component="span" data-outcome={ visit.outcome }>{ visit.outcome }</Outcome></TableCell>
                </TableRow>
              ) ) }
            </TableBody>
          </Table>
        </VisitorTable>
      ) : (
        <SectionNote component="p" sx={ { pt: 2 } }>No visits in this period.</SectionNote>
      ) }
    </Box>
  );
}
