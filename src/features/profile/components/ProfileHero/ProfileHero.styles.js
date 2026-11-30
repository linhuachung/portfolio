'use client';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

const AVATAR = 144;
const OVERLAP = 56;

export const HeroRoot = styled( Box )( {
  display: 'grid'
} );

// A cover photo and an overlapping round portrait, the layout people know from
// social profiles. The plain colour shows while the photo loads or if it fails.
export const Cover = styled( Box )( ( { theme } ) => ( {
  position: 'relative',
  height: 220,
  overflow: 'hidden',
  borderRadius: 10,
  backgroundColor: theme.palette.primary.main,
  '&::after': { content: '""', position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 55%, rgba(0, 0, 0, .35))', pointerEvents: 'none' },
  '& > .MuiButton-root': {
    position: 'absolute',
    right: theme.spacing( 2 ),
    bottom: theme.spacing( 2 ),
    zIndex: 1,
    color: theme.palette.text.primary,
    backgroundColor: theme.palette.background.default,
    boxShadow: 'none',
    '&:hover': { backgroundColor: theme.palette.background.paper }
  },
  [theme.breakpoints.down( 'sm' )]: { height: 150 }
} ) );

export const CoverImage = styled( Box )( {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover'
} );

export const CoverCredit = styled( Box )( ( { theme } ) => ( {
  position: 'absolute',
  top: theme.spacing( 1.5 ),
  right: theme.spacing( 2 ),
  zIndex: 1,
  color: 'rgba(255, 255, 255, .88)',
  textShadow: '0 1px 2px rgba(0, 0, 0, .5)',
  fontSize: '.75rem'
} ) );

export const HeroIdentity = styled( Box )( ( { theme } ) => ( {
  // The portrait overlaps the cover; name and actions start just below the cover edge.
  display: 'flex',
  alignItems: 'flex-start',
  flexWrap: 'wrap',
  gap: theme.spacing( 1, 3 ),
  padding: theme.spacing( 0, 3.5 ),
  marginTop: -OVERLAP,
  position: 'relative',
  [theme.breakpoints.down( 'sm' )]: { padding: theme.spacing( 0, 1.5 ), marginTop: -44 }
} ) );

export const HeroAvatar = styled( Avatar )( ( { theme } ) => ( {
  width: AVATAR,
  height: AVATAR,
  flexShrink: 0,
  border: `4px solid ${theme.palette.background.default}`,
  color: theme.palette.text.secondary,
  backgroundColor: alpha( theme.palette.text.primary, .12 ),
  fontSize: '2.6rem',
  '& .MuiAvatar-img': { objectFit: 'cover' },
  [theme.breakpoints.down( 'sm' )]: { width: 96, height: 96, fontSize: '2rem' }
} ) );

export const HeroText = styled( Box )( ( { theme } ) => ( {
  flex: '1 1 260px',
  minWidth: 0,
  display: 'grid',
  gap: theme.spacing( .5 ),
  paddingTop: OVERLAP + 14,
  [theme.breakpoints.down( 'sm' )]: { flexBasis: '100%', paddingTop: 0 },
  '& h1': { margin: 0, fontSize: '1.9rem', fontWeight: 600, letterSpacing: '-.02em', lineHeight: 1.2 },
  '& p:nth-of-type(1)': { fontSize: '1rem' },
  '& p:nth-of-type(2)': { color: theme.palette.text.secondary, fontSize: '.9rem' }
} ) );

export const HeroActions = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing( 1 ),
  paddingTop: OVERLAP + 14,
  [theme.breakpoints.down( 'sm' )]: { paddingTop: 0 },
  '& [data-primary]': {
    color: theme.palette.background.default,
    backgroundColor: theme.palette.text.primary,
    boxShadow: 'none',
    '&:hover': { backgroundColor: theme.palette.text.primary, opacity: .9 }
  }
} ) );

