'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

// A quiet, single-column sign-in in the site's own colours: no hero copy, no decoration.
export const LoginRoot = styled( Box )( ( { theme } ) => ( {
  minHeight: '100%',
  display: 'grid',
  gridTemplateRows: 'auto 1fr auto',
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.default
} ) );

export const LoginBar = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing( 2 ),
  padding: theme.spacing( 3.5, 5 ),
  [theme.breakpoints.down( 'sm' )]: { padding: theme.spacing( 2.5, 2.5 ) }
} ) );

export const LoginWordmark = styled( Typography )( ( { theme } ) => ( {
  flex: 1,
  fontSize: '.95rem',
  fontWeight: 600,
  '& span': { color: theme.palette.text.secondary, fontWeight: 400 }
} ) );

export const LoginMain = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  placeItems: 'center',
  padding: theme.spacing( 3, 2.5 )
} ) );

export const LoginColumn = styled( Box )( ( { theme } ) => ( {
  width: 'min(100%, 380px)',
  display: 'grid',
  gap: theme.spacing( 2.5 )
} ) );

export const LoginTitle = styled( Typography )( {
  margin: 0,
  fontSize: '1.9rem',
  fontWeight: 600,
  letterSpacing: '-.02em',
  lineHeight: 1.15
} );

export const LoginLede = styled( Typography )( ( { theme } ) => ( {
  marginTop: theme.spacing( .75 ),
  color: theme.palette.text.secondary,
  fontSize: '.95rem',
  lineHeight: 1.5
} ) );

export const LoginNote = styled( Typography )( ( { theme } ) => ( {
  paddingTop: theme.spacing( 2 ),
  borderTop: `1px solid ${theme.palette.divider}`,
  color: theme.palette.text.secondary,
  fontSize: '.82rem',
  lineHeight: 1.55
} ) );

export const LoginFooter = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing( 1, 3 ),
  justifyContent: 'space-between',
  padding: theme.spacing( 3, 5 ),
  color: theme.palette.text.secondary,
  fontSize: '.78rem',
  [theme.breakpoints.down( 'sm' )]: { padding: theme.spacing( 2, 2.5 ) }
} ) );
