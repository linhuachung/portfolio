'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

export const HeaderRoot = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  gap: theme.spacing( 3 )
} ) );

export const HeaderCopy = styled( Box )( ( { theme } ) => ( {
  flex: '1 1 520px',
  maxWidth: 780,
  display: 'grid',
  gap: theme.spacing( 1.25 )
} ) );

export const HeaderDate = styled( Typography )( ( { theme } ) => ( {
  color: theme.palette.text.secondary,
  fontSize: '.9rem'
} ) );

export const HeaderTitle = styled( Typography )( ( { theme } ) => ( {
  margin: 0,
  fontSize: '1.9rem',
  fontWeight: 600,
  letterSpacing: '-.02em',
  lineHeight: 1.2,
  textWrap: 'balance',
  [theme.breakpoints.down( 'sm' )]: { fontSize: '1.45rem' }
} ) );

export const HeaderLede = styled( Typography )( ( { theme } ) => ( {
  color: theme.palette.text.secondary,
  fontSize: '1rem',
  lineHeight: 1.5
} ) );

export const HeaderActions = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing( 1 )
} ) );

export const HeaderUpdated = styled( Typography )( ( { theme } ) => ( {
  color: theme.palette.text.secondary,
  fontSize: '.8rem',
  whiteSpace: 'nowrap'
} ) );
