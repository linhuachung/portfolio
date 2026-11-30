'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';
import { StaticView } from '../../styles/Resume.styles';
import { EASE_OUT, enterChildren, enterItems, revealY } from '../../styles/motion';

// An editorial layout: the statement and lede on the left, an open "colophon" rail of facts on
// the right, ruled by one green line. No card, no icons: hierarchy comes from type and space.
const STACKED = '@media (max-width: 899px)';
const NARROW = '@media (max-width: 680px)';
const LANDSCAPE = '@media (max-height: 520px) and (orientation: landscape)';
const SHORT = '@media (max-height: 760px)';
// Small phones (iPhone SE class): everything a step tighter so the section still fits.
const TINY = '@media (max-width: 680px) and (max-height: 620px)';
// The quiet "This site" row only where there is room for it.
const NO_COLOPHON = '@media (max-width: 899px), (max-height: 760px)';

export const AboutViewRoot = styled( StaticView )( {
  maxWidth: 1180,
  gridTemplate: 'auto / minmax(0, 1.15fr) minmax(0, 1fr)',
  // Top-aligned like every résumé section, so switching sections never moves the starting line.
  alignItems: 'start',
  gap: 'clamp(2rem, 5vw, 4.5rem)',
  [STACKED]: { gridTemplate: 'auto auto / minmax(0, 1fr)', gap: '1.25rem' },
  [NARROW]: { gap: '.85rem' },
  [TINY]: { gap: '.55rem' },
  [LANDSCAPE]: { gridTemplate: 'auto / minmax(0, 1.1fr) minmax(220px, .9fr)', alignItems: 'start', gap: '1rem' }
} );

export const AboutNarrative = styled( Box )( {
  ...enterChildren( { count: 4, step: 70, base: 60 } ),
  minWidth: 0,
  display: 'grid',
  alignContent: 'start',
  justifyItems: 'start',
  gap: 'clamp(.85rem, 2vh, 1.35rem)',
  [NARROW]: { gap: '.55rem' },
  [TINY]: { gap: '.4rem' },
  [LANDSCAPE]: { gap: '.35rem' }
} );

export const AboutTitle = styled( Typography )( ( { theme } ) => ( {
  maxWidth: '18ch',
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: 'clamp(1.75rem, 1.2rem + 2vw, 3rem)',
  fontWeight: 700,
  letterSpacing: '-.02em',
  lineHeight: 1.1,
  textWrap: 'balance',
  [SHORT]: { fontSize: 'clamp(1.5rem, 1rem + 1.6vw, 2.25rem)' },
  [NARROW]: { fontSize: '1.5rem' },
  [TINY]: { fontSize: '1.3rem' },
  [LANDSCAPE]: { fontSize: '1.25rem' }
} ) );

export const AboutSummary = styled( Typography )( ( { theme } ) => ( {
  maxWidth: '56ch',
  margin: 0,
  color: alpha( theme.palette.text.primary, .85 ),
  fontSize: '1.125rem',
  lineHeight: 1.6,
  textWrap: 'pretty',
  [SHORT]: { fontSize: '1rem' },
  [NARROW]: { maxWidth: 'none', fontSize: '.875rem', lineHeight: 1.5 },
  [TINY]: { fontSize: '.8125rem', lineHeight: 1.4 },
  [LANDSCAPE]: { fontSize: '.75rem', lineHeight: 1.35 }
} ) );

// One quiet line instead of button-like chips; the separators carry the accent.
export const AboutDomains = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '.15rem .6rem',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  color: theme.palette.text.secondary,
  fontFamily: 'var(--portfolio-mono), monospace',
  fontSize: '.8125rem',
  letterSpacing: '.04em',
  '& > li + li::before': { content: '"/"', marginRight: '.6rem', color: theme.palette.primary.main },
  [NARROW]: { fontSize: '.75rem' },
  [LANDSCAPE]: { fontSize: '.6875rem' },
  // Short phones drop the domains; Home and Experience already list them.
  '@media (max-width: 680px) and (max-height: 620px)': { display: 'none' }
} ) );

export const FactRail = styled( Box )( ( { theme } ) => ( {
  ...enterItems( '& > div:nth-child({n})', { count: 6, step: 70, base: 220 } ),
  position: 'relative',
  minWidth: 0,
  display: 'grid',
  margin: 0,
  paddingLeft: '2rem',
  // The single accent: a green rule that draws down beside the facts.
  '&::before': {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 2,
    content: '""',
    borderRadius: 2,
    backgroundColor: theme.palette.primary.main,
    animation: `${revealY} 700ms ${EASE_OUT} 200ms backwards`
  },
  [STACKED]: { paddingLeft: 0, borderTop: `1px solid ${theme.palette.divider}`, '&::before': { display: 'none' } },
  [LANDSCAPE]: { paddingLeft: '1rem' }
} ) );

export const FactRow = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: '7.5rem minmax(0, 1fr)',
  alignItems: 'baseline',
  gap: '1rem',
  padding: '.9rem 0',
  '& + &': { borderTop: `1px solid ${theme.palette.divider}` },
  '& dt': {
    margin: 0,
    color: theme.palette.text.secondary,
    fontFamily: 'var(--portfolio-mono), monospace',
    fontSize: '.6875rem',
    letterSpacing: '.08em',
    lineHeight: 1.4,
    textTransform: 'uppercase'
  },
  '& dd': { minWidth: 0, margin: 0, color: theme.palette.text.primary, fontSize: '.9375rem', fontWeight: 550, lineHeight: 1.45 },
  // Focus reads as the statement of the rail.
  '&[data-focus] dd': { fontSize: '1.0625rem', fontWeight: 650, letterSpacing: '-.01em' },
  // "This site" is a colophon note: quieter, last, only where there is room.
  '&[data-colophon] dd': { color: theme.palette.text.secondary, fontFamily: 'var(--portfolio-mono), monospace', fontSize: '.75rem', fontWeight: 450, lineHeight: 1.6 },
  '&[data-colophon]': { [NO_COLOPHON]: { display: 'none' } },
  [SHORT]: { padding: '.6rem 0' },
  [NARROW]: { gridTemplateColumns: '5.5rem minmax(0, 1fr)', gap: '.6rem', padding: '.5rem 0', '& dd': { fontSize: '.8125rem' }, '&[data-focus] dd': { fontSize: '.875rem' } },
  [TINY]: { padding: '.35rem 0' },
  [LANDSCAPE]: { gridTemplateColumns: '5.75rem minmax(0, 1fr)', gap: '.5rem', padding: '.3rem 0', '& dd': { fontSize: '.75rem' }, '&[data-focus] dd': { fontSize: '.8125rem' } }
} ) );

export const VisuallyHidden = styled( Box )( {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap'
} );
