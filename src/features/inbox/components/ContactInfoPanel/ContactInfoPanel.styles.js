'use client';

import Box from '@mui/material/Box';
import MuiLink from '@mui/material/Link';
import { styled } from '@mui/material/styles';

export const DetailList = styled( Box )( ( { theme } ) => ( {
  margin: 0,
  display: 'grid',
  gridTemplateColumns: '88px minmax(0, 1fr)',
  gap: theme.spacing( 1, 2 ),
  '& dt': { color: theme.palette.text.secondary, fontSize: '.88rem' },
  '& dd': { margin: 0, minWidth: 0, fontSize: '.9rem', overflowWrap: 'anywhere' }
} ) );

export const DetailLink = styled( MuiLink )( ( { theme } ) => ( { color: theme.palette.text.primary, textDecorationColor: theme.palette.divider, textUnderlineOffset: 3, '&:hover': { textDecorationColor: 'currentColor' } } ) );
