'use client';

import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';

export const StudioPage = styled( Box )( ( { theme } ) => ( {
  // Centred in the space beside the navigation, so wide screens do not leave the
  // page stuck to the left with an empty right half.
  width: 'min(100%, 1360px)',
  marginInline: 'auto',
  minHeight: '100%',
  padding: theme.spacing( 5, 5, 6 ),
  boxSizing: 'border-box',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  alignContent: 'start',
  gap: theme.spacing( 4 ),
  [theme.breakpoints.down( 'md' )]: { padding: theme.spacing( 3, 2.5, 5 ), gap: theme.spacing( 3 ) }
} ) );

export const StudioHeader = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: theme.spacing( 2 ),
  '& > div:first-of-type': { display: 'grid', gap: theme.spacing( 1 ) },
  [theme.breakpoints.down( 'lg' )]: { alignItems: 'flex-start', flexDirection: 'column' }
} ) );

// Where the page sits, in plain words: no coloured, letter-spaced capitals.
export const StudioEyebrow = styled( Typography )( ( { theme } ) => ( {
  color: theme.palette.text.secondary,
  fontSize: '.9rem'
} ) );

export const StudioTitle = styled( Typography )( ( { theme } ) => ( {
  color: theme.palette.text.primary,
  fontSize: '1.9rem',
  fontWeight: 600,
  letterSpacing: '-.02em',
  lineHeight: 1.2,
  textWrap: 'balance'
} ) );

export const StudioDescription = styled( Typography )( ( { theme } ) => ( {
  maxWidth: '66ch',
  color: theme.palette.text.secondary,
  fontSize: '1rem',
  lineHeight: 1.5,
  textWrap: 'pretty'
} ) );

export const StudioActions = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing( 1 ),
  flexWrap: 'wrap'
} ) );

export const PreviewButton = styled( Button )( ( { theme } ) => ( {
  minHeight: 42,
  flexShrink: 0,
  borderColor: theme.palette.divider,
  color: theme.palette.text.primary,
  whiteSpace: 'nowrap',
  '&:hover': { borderColor: theme.palette.primary.main, color: theme.palette.primary.main }
} ) );

// A quiet note under the heading, not a coloured banner.
export const SourceNotice = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignItems: 'start',
  gap: theme.spacing( 1.25 ),
  maxWidth: '72ch',
  color: theme.palette.text.secondary,
  '& svg': { marginTop: 2, fontSize: '1.1rem' },
  '& p:first-of-type': { color: theme.palette.text.primary, fontSize: '.9rem', fontWeight: 600 },
  '& p:last-of-type': { fontSize: '.88rem', lineHeight: 1.5 }
} ) );

export const FactStrip = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  borderTop: `1px solid ${theme.palette.divider}`,
  borderBottom: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down( 'md' )]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }
} ) );

export const Fact = styled( Box )( ( { theme } ) => ( {
  minWidth: 0,
  display: 'grid',
  gap: theme.spacing( .5 ),
  padding: theme.spacing( 2 ),
  borderLeft: `1px solid ${theme.palette.divider}`,
  '&:first-of-type': { borderLeft: 0 },
  '& dt': { color: theme.palette.text.secondary, fontSize: '.88rem' },
  '& dd': { margin: 0, color: theme.palette.text.primary, fontFamily: 'var(--portfolio-mono), monospace', fontSize: '2rem', fontWeight: 500, letterSpacing: '-.03em' },
  [theme.breakpoints.down( 'md' )]: {
    '&:nth-of-type(3)': { borderLeft: 0, borderTop: `1px solid ${theme.palette.divider}` },
    '&:nth-of-type(4)': { borderTop: `1px solid ${theme.palette.divider}` }
  }
} ) );

export const RecordList = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  borderTop: `1px solid ${theme.palette.divider}`
} ) );

export const RecordRow = styled( Paper )( ( { theme } ) => ( {
  minWidth: 0,
  display: 'grid',
  gridTemplateColumns: 'minmax(180px, .75fr) minmax(0, 1.55fr) auto',
  gap: theme.spacing( 3 ),
  alignItems: 'start',
  padding: theme.spacing( 2.25, 0 ),
  border: 0,
  borderBottom: `1px solid ${theme.palette.divider}`,
  borderRadius: 0,
  color: theme.palette.text.primary,
  backgroundColor: 'transparent',
  backgroundImage: 'none',
  boxShadow: 'none',
  transition: theme.transitions.create( ['background-color', 'padding'], { duration: 180 } ),
  '&:hover': { paddingInline: theme.spacing( 1.5 ), backgroundColor: alpha( theme.palette.text.primary, .025 ) },
  [theme.breakpoints.down( 'lg' )]: { gridTemplateColumns: '1fr auto', gap: theme.spacing( 1.25 ), '& > div:nth-of-type(2)': { gridColumn: '1 / -1' } },
  [theme.breakpoints.down( 'sm' )]: { gridTemplateColumns: '1fr', '& > *': { gridColumn: '1 !important' } }
} ) );

export const RecordIdentity = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignItems: 'center',
  gap: theme.spacing( .4 ),
  columnGap: theme.spacing( 1.25 ),
  '& > div:last-of-type': { minWidth: 0, display: 'grid', gap: theme.spacing( .4 ) },
  '& h2': { color: theme.palette.text.primary, fontSize: '1rem', fontWeight: 600, lineHeight: 1.3 },
  '& p': { color: theme.palette.text.secondary, fontSize: '.82rem', lineHeight: 1.45 }
} ) );

export const RecordAvatar = styled( Avatar )( ( { theme } ) => ( {
  width: 44,
  height: 44,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 8,
  color: theme.palette.text.secondary,
  backgroundColor: alpha( theme.palette.text.primary, .06 ),
  '& img': { objectFit: 'cover' }
} ) );

export const RecordBody = styled( Box )( ( { theme } ) => ( {
  minWidth: 0,
  display: 'grid',
  gap: theme.spacing( 1 ),
  '& > p': { color: theme.palette.text.primary, fontSize: '.92rem', lineHeight: 1.55 },
  '& ul': { margin: 0, paddingLeft: theme.spacing( 2.25 ), color: theme.palette.text.secondary, fontSize: '.86rem', lineHeight: 1.55 }
} ) );

export const TagRow = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing( .6 )
} ) );

export const Tag = styled( Typography )( ( { theme } ) => ( {
  padding: theme.spacing( .4, .75 ),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 4,
  color: theme.palette.text.secondary,
  fontSize: '.75rem',
  lineHeight: 1.2
} ) );

export const RecordAside = styled( Box )( ( { theme } ) => ( {
  minWidth: 132,
  display: 'grid',
  justifyItems: 'end',
  gap: theme.spacing( 1 ),
  [theme.breakpoints.down( 'sm' )]: { minWidth: 0, justifyItems: 'start' }
} ) );

export const StateBadge = styled( Typography, { shouldForwardProp: prop => prop !== '$tone' } )( ( { theme, $tone = 'neutral' } ) => {
  const colors = { positive: theme.palette.success.main, caution: theme.palette.warning.main, neutral: theme.palette.text.secondary, info: theme.palette.info.main };
  const color = colors[$tone] || colors.neutral;
  return {
    display: 'inline-flex',
    padding: theme.spacing( .3, .75 ),
    borderRadius: 4,
    color,
    backgroundColor: alpha( color, .1 ),
    fontSize: '.75rem',
    fontWeight: 600,
    lineHeight: 1.3
  };
} );

export const TextAction = styled( Button )( ( { theme } ) => ( {
  minHeight: 34,
  paddingInline: theme.spacing( 1 ),
  color: theme.palette.text.primary,
  fontSize: '.82rem',
  '&:hover': { backgroundColor: alpha( theme.palette.text.primary, .06 ) }
} ) );
