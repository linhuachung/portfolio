'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

// Short fields pair up in two columns; long text, lists and groups take the full row.
export const FieldGrid = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: theme.spacing( 2.5, 2 ),
  '& > [data-wide]': { gridColumn: '1 / -1' },
  [theme.breakpoints.down( 'sm' )]: { gridTemplateColumns: '1fr' }
} ) );

export const GroupLabel = styled( Typography )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'baseline',
  gap: theme.spacing( 1 ),
  paddingBottom: theme.spacing( .75 ),
  borderBottom: `1px solid ${theme.palette.divider}`,
  fontSize: '.9rem',
  fontWeight: 600,
  '& span': { color: theme.palette.text.secondary, fontWeight: 400 }
} ) );

// Each entry of a list folds open on its own, so long lists stay short to scan.
export const ItemList = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gap: theme.spacing( 1 ),
  '& .MuiAccordion-root': {
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 8,
    backgroundColor: theme.palette.background.default,
    backgroundImage: 'none',
    '&::before': { display: 'none' }
  },
  '& .MuiAccordionSummary-root': { minHeight: 48, paddingInline: theme.spacing( 2 ) },
  '& .MuiAccordionDetails-root': { padding: theme.spacing( 1, 2, 2 ) }
} ) );
