'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { SectionHead, SectionNote, SectionTitle } from '../../styles/Overview.styles';
import { Meter, SourceRow, SourceRows } from './SourceList.styles';

export default function SourceList( { sources = [] } ) {
  const busiest = Math.max( 1, ...sources.map( source => source.sessions ) );
  return (
    <Box component="section" aria-labelledby="sources-title">
      <SectionHead>
        <SectionTitle component="h2" id="sources-title">Where visits came from</SectionTitle>
        <SectionNote component="p" aria-hidden="true">visits · CV</SectionNote>
      </SectionHead>
      { sources.length ? (
        <SourceRows component="ul">
          { sources.map( source => (
            <SourceRow
              component="li"
              key={ source.channel }
              aria-label={ `${source.channel}: ${source.sessions} visits, CV taken ${source.cv} times` }
            >
              <Box aria-hidden="true">
                <Typography component="span">{ source.channel }</Typography>
                <Meter><Box sx={ { width: `${( source.sessions / busiest ) * 100}%` } } /></Meter>
              </Box>
              <Typography component="span" aria-hidden="true">{ source.sessions }</Typography>
              <Typography component="span" aria-hidden="true" data-cv>{ source.cv }</Typography>
            </SourceRow>
          ) ) }
        </SourceRows>
      ) : (
        <SectionNote component="p" sx={ { pt: 2 } }>No visits in this period.</SectionNote>
      ) }
    </Box>
  );
}
