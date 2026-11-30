'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

export const TodoRows = styled( Box )( {
  margin: 0,
  padding: 0,
  listStyle: 'none'
} );

export const TodoRow = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: '140px minmax(0, 1fr) auto',
  alignItems: 'center',
  gap: theme.spacing( 2.5 ),
  padding: theme.spacing( 1.75, 0 ),
  borderBottom: `1px solid ${theme.palette.divider}`,
  '& [data-primary]': { color: theme.palette.background.default, backgroundColor: theme.palette.text.primary, boxShadow: 'none', '&:hover': { backgroundColor: theme.palette.text.primary, opacity: .9 } },
  [theme.breakpoints.down( 'sm' )]: { gridTemplateColumns: 'minmax(0, 1fr) auto', '& > p:first-of-type': { gridColumn: '1 / -1' } }
} ) );

export const TodoDue = styled( Typography )( ( { theme } ) => ( {
  fontSize: '.88rem',
  fontWeight: 600,
  color: theme.palette.text.secondary,
  '&[data-tone="late"]': { color: theme.palette.error.main },
  '&[data-tone="soon"]': { color: theme.palette.warning.main }
} ) );

export const TodoCopy = styled( Box )( ( { theme } ) => ( {
  minWidth: 0,
  display: 'grid',
  gap: 2,
  '& p:first-of-type': { fontSize: '.95rem', fontWeight: 600 },
  '& p:last-of-type': { color: theme.palette.text.secondary, fontSize: '.86rem' }
} ) );
