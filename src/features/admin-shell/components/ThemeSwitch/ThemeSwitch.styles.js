'use client';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { alpha, styled } from '@mui/material/styles';

const KNOB = 24;
const INSET = 2;

// The whole row toggles: a label on the left, the day / night track on the right.
export const SwitchRow = styled( ButtonBase )( ( { theme } ) => ( {
  width: '100%',
  minHeight: 38,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing( 1.5 ),
  paddingInline: theme.spacing( 1.25 ),
  borderRadius: 6,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: '.88rem',
  fontWeight: 500,
  '&:hover': { backgroundColor: alpha( theme.palette.text.primary, .04 ) },
  '&.Mui-focusVisible': { outline: `2px solid ${theme.palette.text.primary}`, outlineOffset: 2 },
  // The icon under the knob turns paper-coloured; the other one stays faint.
  '&[data-mode="light"] [data-icon="day"], &[data-mode="dark"] [data-icon="night"]': { color: theme.palette.background.default },
  '&[data-mode="dark"] [data-knob]': { transform: `translateX(${KNOB + 6}px)` }
} ) );

export const Track = styled( Box )( ( { theme } ) => ( {
  position: 'relative',
  flexShrink: 0,
  width: KNOB * 2 + 6 + INSET * 2 + 2,
  height: KNOB + INSET * 2 + 2,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingInline: INSET,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 999,
  backgroundColor: alpha( theme.palette.text.primary, .06 ),
  '& svg': {
    position: 'relative',
    zIndex: 1,
    width: KNOB,
    fontSize: 15,
    color: theme.palette.text.secondary,
    transition: theme.transitions.create( 'color', { duration: 200 } )
  }
} ) );

export const Knob = styled( Box )( ( { theme } ) => ( {
  position: 'absolute',
  top: INSET,
  left: INSET,
  width: KNOB,
  height: KNOB,
  borderRadius: '50%',
  backgroundColor: theme.palette.text.primary,
  transition: theme.transitions.create( 'transform', { duration: 200 } ),
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' }
} ) );
