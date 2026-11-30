'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const DialogHead = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'flex-start',
  gap: theme.spacing( 2 ),
  padding: theme.spacing( 2.5, 3, 2 ),
  borderBottom: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down( 'sm' )]: { padding: theme.spacing( 2 ) }
} ) );

export const DialogHeadText = styled( Box )( ( { theme } ) => ( {
  flex: 1,
  minWidth: 0,
  display: 'grid',
  gap: theme.spacing( .5 ),
  '& h2': { margin: 0, fontSize: '1.2rem', fontWeight: 600, letterSpacing: '-.01em' },
  '& p': { color: theme.palette.text.secondary, fontSize: '.88rem', lineHeight: 1.5 }
} ) );

export const DialogBody = styled( Box )( ( { theme } ) => ( {
  flex: 1,
  minHeight: 0,
  overflowY: 'auto',
  padding: theme.spacing( 3 ),
  [theme.breakpoints.down( 'sm' )]: { padding: theme.spacing( 2 ) }
} ) );

export const DialogFooter = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: theme.spacing( 1 ),
  padding: theme.spacing( 1.5, 3 ),
  borderTop: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.default,
  [theme.breakpoints.down( 'sm' )]: { padding: theme.spacing( 1.5, 2 ) }
} ) );
