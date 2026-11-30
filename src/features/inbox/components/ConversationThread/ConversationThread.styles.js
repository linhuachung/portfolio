'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';

export const Thread = styled( Box )( ( { theme } ) => ( {
  margin: 0,
  padding: 0,
  listStyle: 'none',
  display: 'grid',
  gap: theme.spacing( 2 )
} ) );

// Their message sits flat on the page; your replies are indented and framed, the way
// a mail app shows your own messages in a thread.
export const Bubble = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gap: theme.spacing( 1 ),
  '&[data-side="you"]': {
    marginLeft: theme.spacing( 3 ),
    padding: theme.spacing( 1.75, 2 ),
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 10,
    backgroundColor: theme.palette.control?.surface || theme.palette.background.paper
  },
  '&[data-sent]': { borderColor: alpha( theme.palette.primary.main, .5 ) },
  [theme.breakpoints.down( 'sm' )]: { '&[data-side="you"]': { marginLeft: theme.spacing( 1 ) } }
} ) );

export const BubbleHead = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing( 1 ),
  '& > p': { minWidth: 0, color: theme.palette.text.secondary, fontSize: '.85rem', overflowWrap: 'anywhere' },
  '& strong': { color: theme.palette.text.primary, fontWeight: 600 }
} ) );

export const Initials = styled( Box )( ( { theme } ) => ( {
  width: 28,
  height: 28,
  flexShrink: 0,
  display: 'grid',
  placeItems: 'center',
  borderRadius: '50%',
  backgroundColor: alpha( theme.palette.text.primary, .1 ),
  color: theme.palette.text.primary,
  fontSize: '.68rem',
  fontWeight: 700,
  '&[data-you]': { backgroundColor: theme.palette.text.primary, color: theme.palette.background.default, fontSize: '.6rem' }
} ) );

export const BubbleBody = styled( Typography )( {
  fontSize: '.93rem',
  lineHeight: 1.65,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  '&[data-folded]': { display: '-webkit-box', overflow: 'hidden', WebkitBoxOrient: 'vertical', WebkitLineClamp: 4 }
} );

// Icon plus words, never colour alone: "Emailed to … · date" or "Not emailed".
export const StatusPill = styled( Box )( ( { theme } ) => {
  const sent = theme.palette.primary.main;
  const unsent = theme.palette.warning.main;
  return {
    display: 'flex',
    alignItems: 'flex-start',
    gap: theme.spacing( .75 ),
    justifySelf: 'start',
    padding: theme.spacing( .5, 1.25 ),
    borderRadius: 999,
    fontSize: '.84rem',
    fontWeight: 600,
    '& svg': { fontSize: '1.05rem', marginTop: 1, flexShrink: 0 },
    '& span': { fontSize: 'inherit', fontWeight: 'inherit', overflowWrap: 'anywhere' },
    '&[data-state="sent"]': { color: sent, backgroundColor: alpha( sent, .1 ) },
    '&[data-state="unsent"]': { color: unsent, backgroundColor: alpha( unsent, .12 ) }
  };
} );

export const BubbleActions = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  gap: theme.spacing( .5 ),
  paddingTop: theme.spacing( .5 ),
  borderTop: `1px solid ${theme.palette.divider}`,
  '& .MuiButton-root': { minWidth: 0, fontSize: '.82rem' }
} ) );
