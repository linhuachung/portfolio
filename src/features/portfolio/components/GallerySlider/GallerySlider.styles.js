'use client';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';

// Controls sit on the image, so they look the same in both themes.
const CONTROL_BG = 'rgba(15, 16, 14, .55)';
const CONTROL_BG_HOVER = 'rgba(15, 16, 14, .75)';
const REDUCED = '@media (prefers-reduced-motion: reduce)';

// Takes all the room it is given; the frame inside is sized to the current image.
export const SliderRoot = styled( Box )( {
  position: 'relative',
  flex: '1 1 auto',
  minWidth: 0,
  minHeight: 0,
  display: 'flex',
  alignItems: 'flex-start',
  // Centred in the row under the two columns.
  justifyContent: 'center',
  '&[data-size="full"]': { alignItems: 'center', justifyContent: 'center' }
} );

// The frame hugs the image: no border, no background, just rounded corners.
export const Viewport = styled( Box )( ( { theme } ) => ( {
  position: 'relative',
  flexShrink: 0,
  overflow: 'hidden',
  borderRadius: 8,
  transition: theme.transitions.create( ['width', 'height'], { duration: 200 } ),
  [REDUCED]: { transition: 'none' },
  '[data-size="full"] &': { borderRadius: 6 }
} ) );

export const Track = styled( Box )( ( { theme } ) => ( {
  width: '100%',
  height: '100%',
  display: 'flex',
  overflowX: 'auto',
  overflowY: 'hidden',
  scrollSnapType: 'x mandatory',
  scrollbarWidth: 'none',
  overscrollBehaviorX: 'contain',
  '&::-webkit-scrollbar': { display: 'none' },
  '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: -3, borderRadius: 8 },
  '@media (prefers-reduced-motion: no-preference)': { scrollBehavior: 'smooth' }
} ) );

// In the dark theme photos are dimmed a little so they do not outshine the text.
export const Slide = styled( Box )( ( { theme } ) => ( {
  position: 'relative',
  flex: '0 0 100%',
  height: '100%',
  scrollSnapAlign: 'start',
  scrollSnapStop: 'always',
  '& img': { objectFit: 'contain', filter: theme.palette.mode === 'dark' ? 'brightness(.88) saturate(.9)' : 'none' }
} ) );

export const SlideButton = styled( ButtonBase )( ( { theme } ) => ( {
  position: 'absolute',
  inset: 0,
  cursor: 'zoom-in',
  '&.Mui-focusVisible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: -3, borderRadius: 8 }
} ) );

export const NavButton = styled( IconButton )( ( { theme } ) => ( {
  position: 'absolute',
  top: '50%',
  zIndex: 1,
  width: 32,
  height: 32,
  transform: 'translateY(-50%)',
  color: '#fff',
  backgroundColor: CONTROL_BG,
  backdropFilter: 'blur(6px)',
  transition: theme.transitions.create( ['opacity', 'background-color'], { duration: 150 } ),
  [REDUCED]: { transition: 'none' },
  '&:hover': { backgroundColor: CONTROL_BG_HOVER },
  '&.Mui-focusVisible': { outline: '2px solid #fff', outlineOffset: 2 },
  '& svg': { fontSize: 20 },
  '&[data-nav="prev"]': { left: 8 },
  '&[data-nav="next"]': { right: 8 },
  '&.Mui-disabled': { opacity: '0 !important', pointerEvents: 'none' },
  '[data-size="full"] &': { width: 44, height: 44, '&[data-nav="prev"]': { left: 16 }, '&[data-nav="next"]': { right: 16 } }
} ) );

// "2 / 4" in a small translucent pill on the image's bottom-right corner.
export const CounterPill = styled( Box )( {
  position: 'absolute',
  right: 12,
  bottom: 12,
  zIndex: 1,
  padding: '2px 8px',
  borderRadius: 6,
  color: '#fff',
  backgroundColor: CONTROL_BG,
  backdropFilter: 'blur(6px)',
  fontFamily: 'var(--portfolio-mono), monospace',
  fontSize: 11,
  fontVariantNumeric: 'tabular-nums'
} );

export const Counter = styled( Box )( {
  position: 'absolute',
  bottom: -32,
  left: '50%',
  transform: 'translateX(-50%)',
  color: 'rgba(255, 255, 255, .8)',
  fontFamily: 'var(--portfolio-mono), monospace',
  fontSize: 12,
  fontVariantNumeric: 'tabular-nums'
} );

export const VisuallyHidden = styled( Box )( {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap'
} );
