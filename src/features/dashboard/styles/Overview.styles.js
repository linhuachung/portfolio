'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

// The overview reads like a page, not a grid of cards: sections are separated by
// space and hairlines, numbers carry the weight.
export const OverviewPage = styled( Box )( ( { theme } ) => ( {
  // Centred in the space beside the navigation, so wide screens do not leave the
  // page stuck to the left with an empty right half.
  width: 'min(100%, 1360px)',
  marginInline: 'auto',
  display: 'grid',
  // A wide table must scroll inside its own box, never widen the page.
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: theme.spacing( 5 ),
  padding: theme.spacing( 5, 5, 6 ),
  boxSizing: 'border-box',
  [theme.breakpoints.down( 'md' )]: { gap: theme.spacing( 4 ), padding: theme.spacing( 3, 2.5, 5 ) }
} ) );

export const SectionHead = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'baseline',
  gap: theme.spacing( 1.5 ),
  paddingBottom: theme.spacing( 1.25 ),
  borderBottom: `1px solid ${theme.palette.divider}`
} ) );

export const SectionTitle = styled( Typography )( {
  margin: 0,
  flex: 1,
  fontSize: '1rem',
  fontWeight: 600
} );

export const SectionNote = styled( Typography )( ( { theme } ) => ( {
  color: theme.palette.text.secondary,
  fontSize: '.82rem'
} ) );

export const TwoColumns = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) minmax(260px, 320px)',
  gap: theme.spacing( 6 ),
  [theme.breakpoints.down( 'md' )]: { gridTemplateColumns: '1fr', gap: theme.spacing( 4 ) }
} ) );
