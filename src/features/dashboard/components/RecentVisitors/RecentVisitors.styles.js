'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const VisitorTable = styled( Box )( ( { theme } ) => ( {
  overflowX: 'auto',
  '& .MuiTableCell-root': {
    padding: theme.spacing( 1.25, 2, 1.25, 0 ),
    borderColor: theme.palette.divider,
    fontSize: '.9rem',
    whiteSpace: 'nowrap'
  },
  '& .MuiTableCell-head': { color: theme.palette.text.secondary, fontSize: '.8rem', fontWeight: 500 },
  '& [data-mono]': { fontFamily: 'var(--portfolio-mono), monospace', fontSize: '.82rem', color: theme.palette.text.secondary },
  '& [data-muted]': { color: theme.palette.text.secondary },
  '& [data-journey]': { maxWidth: 460, overflow: 'hidden', textOverflow: 'ellipsis' }
} ) );

export const Outcome = styled( Box )( ( { theme } ) => ( {
  fontWeight: 500,
  color: theme.palette.text.secondary,
  '&[data-outcome="Took CV"]': { color: theme.palette.primary.main },
  '&[data-outcome="Read deeply"]': { color: theme.palette.info.main },
  '&[data-outcome="Looked around"]': { color: theme.palette.text.primary }
} ) );
