'use client';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';
import { EASE_OUT, fadeIn, ringDash } from '../../styles/motion';

export const AvatarImage = styled( Avatar, { shouldForwardProp: prop => !['$size', '$ring'].includes( prop ) } )( ( { theme, $size, $ring } ) => ( {
  width: $size,
  height: $size,
  flex: '0 0 auto',
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: Math.round( $size * .2 ),
  color: theme.palette.text.secondary,
  backgroundColor: theme.palette.background.paper,
  // The dashed frame replaces the soft halo when it is shown.
  boxShadow: $ring ? 'none' : `0 0 0 4px ${alpha( theme.palette.primary.main, .12 )}`,
  fontSize: Math.round( $size * .3 ),
  fontWeight: 620
} ) );

// The photo and its frame: the wrapper takes the photo's size (also when a breakpoint resizes it),
// and the frame sits `$gap` px outside it.
export const RingFrame = styled( Box )( {
  position: 'relative',
  display: 'inline-grid',
  flex: '0 0 auto'
} );

export const Ring = styled( Box, { shouldForwardProp: prop => prop !== '$gap' } )( ( { theme, $gap = 7 } ) => ( {
  position: 'absolute',
  inset: -$gap,
  width: `calc(100% + ${$gap * 2}px)`,
  height: `calc(100% + ${$gap * 2}px)`,
  overflow: 'visible',
  pointerEvents: 'none',
  color: theme.palette.primary.main,
  animation: `${fadeIn} 600ms ${EASE_OUT} 700ms backwards`,
  '& rect': {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    animation: `${ringDash} 20s linear infinite alternate`
  }
} ) );
