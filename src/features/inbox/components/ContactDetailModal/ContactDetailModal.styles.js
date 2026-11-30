'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

// Two columns on wide screens: the conversation on the left, the reply on the right,
// each scrolling on its own so the reply is always in view.

export const ModalHeader = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'flex-start',
  flexWrap: 'wrap',
  gap: theme.spacing( 1.5, 2 ),
  padding: theme.spacing( 2.5, 3 ),
  borderBottom: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down( 'sm' )]: { padding: theme.spacing( 2 ) }
} ) );

export const HeaderText = styled( Box )( ( { theme } ) => ( {
  flex: '1 1 320px',
  minWidth: 0,
  display: 'grid',
  gap: theme.spacing( .5 ),
  '& h2': { margin: 0, fontSize: '1.25rem', fontWeight: 600, letterSpacing: '-.01em' },
  '& p': { color: theme.palette.text.secondary, fontSize: '.88rem' }
} ) );

export const ModalBody = styled( Box )( ( { theme } ) => ( {
  flex: 1,
  minHeight: 0,
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.1fr)',
  // Stacked on narrow screens: rows take their content height and the body scrolls.
  [theme.breakpoints.down( 'md' )]: { gridTemplateColumns: '1fr', gridAutoRows: 'max-content', alignContent: 'start', overflowY: 'auto' }
} ) );

export const ConversationColumn = styled( Box )( ( { theme } ) => ( {
  minHeight: 0,
  overflowY: 'auto',
  display: 'grid',
  alignContent: 'start',
  gap: theme.spacing( 3 ),
  padding: theme.spacing( 3 ),
  borderRight: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down( 'md' )]: { overflowY: 'visible', borderRight: 0 },
  [theme.breakpoints.down( 'sm' )]: { padding: theme.spacing( 2 ) }
} ) );

export const ReplyColumn = styled( Box )( ( { theme } ) => ( {
  minHeight: 0,
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  padding: theme.spacing( 3 ),
  // On narrow screens the reply comes first: what was sent, or what to write next.
  [theme.breakpoints.down( 'md' )]: { order: -1, overflowY: 'visible', borderBottom: `1px solid ${theme.palette.divider}` },
  [theme.breakpoints.down( 'sm' )]: { padding: theme.spacing( 2 ) }
} ) );

export const ModalState = styled( Box )( ( { theme } ) => ( {
  flex: 1,
  display: 'grid',
  placeItems: 'center',
  padding: theme.spacing( 6 )
} ) );
