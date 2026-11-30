'use client';

import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

export const SourceRows = styled( Box )( {
  margin: 0,
  padding: 0,
  listStyle: 'none'
} );

export const SourceRow = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) 36px 28px',
  alignItems: 'end',
  gap: theme.spacing( 1 ),
  padding: theme.spacing( 1.1, 0 ),
  borderBottom: `1px solid ${theme.palette.divider}`,
  '& > div': { display: 'grid', gap: theme.spacing( .6 ), fontSize: '.92rem' },
  '& > span': { textAlign: 'right', fontFamily: 'var(--portfolio-mono), monospace', fontSize: '.88rem' },
  '& > span[data-cv]': { color: theme.palette.primary.main }
} ) );

export const Meter = styled( Box )( ( { theme } ) => ( {
  height: 3,
  backgroundColor: alpha( theme.palette.text.primary, .08 ),
  '& > div': { height: 3, backgroundColor: theme.palette.text.primary }
} ) );
