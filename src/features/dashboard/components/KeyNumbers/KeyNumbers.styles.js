'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const NumberList = styled( Box )( ( { theme } ) => ( {
  margin: 0,
  padding: 0,
  listStyle: 'none',
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  [theme.breakpoints.down( 'md' )]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', rowGap: theme.spacing( 3 ) }
} ) );

export const NumberItem = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gap: theme.spacing( .5 ),
  padding: theme.spacing( 0, 3 ),
  borderLeft: `1px solid ${theme.palette.divider}`,
  '&:first-of-type': { paddingLeft: 0, borderLeft: 0 },
  [theme.breakpoints.down( 'md' )]: { '&:nth-of-type(odd)': { paddingLeft: 0, borderLeft: 0 } },
  '& p:nth-of-type(1)': { color: theme.palette.text.secondary, fontSize: '.88rem' },
  '& p:nth-of-type(2)': {
    fontSize: '2.2rem',
    fontWeight: 500,
    fontVariantNumeric: 'tabular-nums',
    letterSpacing: '-.03em',
    lineHeight: 1.1
  },
  '& p:nth-of-type(3)': { color: theme.palette.text.secondary, fontSize: '.82rem' },
  '& p[data-tone="up"]': { color: theme.palette.primary.main },
  '& p[data-tone="late"]': { color: theme.palette.error.main }
} ) );
