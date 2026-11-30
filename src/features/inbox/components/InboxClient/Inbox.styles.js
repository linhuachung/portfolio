'use client';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';

export const InboxToolbar = styled( Box )( ( { theme } ) => ( {
  width: '100%',
  display: 'grid',
  gridTemplateColumns: 'minmax(320px, 720px) 160px',
  justifyContent: 'start',
  gap: theme.spacing( 1.5 ),
  [theme.breakpoints.down( 'sm' )]: { gridTemplateColumns: '1fr' }
} ) );

export const InboxList = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  borderTop: `1px solid ${theme.palette.divider}`
} ) );

export const InboxRow = styled( ButtonBase, {
  shouldForwardProp: property => !['$unread', '$selected'].includes( property )
} )( ( { theme, $unread, $selected } ) => ( {
  minWidth: 0,
  width: '100%',
  display: 'grid',
  gridTemplateColumns: 'minmax(180px, .75fr) minmax(0, 1.5fr) 150px',
  gap: theme.spacing( 2.5 ),
  alignItems: 'center',
  padding: theme.spacing( 1.75, 1 ),
  borderBottom: `1px solid ${theme.palette.divider}`,
  borderRadius: 0,
  color: theme.palette.text.primary,
  textAlign: 'left',
  // The open message keeps a light tint (grey text stays above 4.5:1) and an ink edge.
  backgroundColor: $selected ? alpha( theme.palette.text.primary, .05 ) : 'transparent',
  boxShadow: $selected ? `inset 3px 0 0 ${theme.palette.text.primary}` : 'none',
  transition: theme.transitions.create( 'background-color', { duration: 160 } ),
  '&:hover': { backgroundColor: alpha( theme.palette.text.primary, $selected ? .05 : .035 ) },
  // Unanswered messages read heavier, like unread mail.
  '& > div:first-of-type p:first-of-type': { fontWeight: $unread ? 700 : 500 },
  [theme.breakpoints.down( 'md' )]: { gridTemplateColumns: 'minmax(0, 1fr) auto', '& > div:nth-of-type(2)': { gridColumn: '1 / -1', gridRow: 2 } },
  [theme.breakpoints.down( 'sm' )]: { paddingInline: theme.spacing( 1 ) }
} ) );

export const Sender = styled( Box )( ( { theme } ) => ( {
  minWidth: 0,
  display: 'grid',
  gap: theme.spacing( .25 ),
  '& p:first-of-type': { overflow: 'hidden', color: theme.palette.text.primary, fontSize: '.95rem', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  '& p:last-of-type': { overflow: 'hidden', color: theme.palette.text.secondary, fontSize: '.82rem', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
} ) );

export const MessagePreview = styled( Box )( ( { theme } ) => ( {
  minWidth: 0,
  display: 'grid',
  gap: theme.spacing( .35 ),
  '& p:first-of-type': { color: theme.palette.text.primary, fontSize: '.88rem', fontWeight: 500 },
  '& p:last-of-type': { display: '-webkit-box', overflow: 'hidden', color: theme.palette.text.secondary, fontSize: '.86rem', lineHeight: 1.45, WebkitBoxOrient: 'vertical', WebkitLineClamp: 2 }
} ) );

export const InboxMeta = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  justifyItems: 'end',
  gap: theme.spacing( .55 ),
  '& p': { color: theme.palette.text.secondary, fontSize: '.8rem', textAlign: 'right' },
  '& p[data-late]': { color: theme.palette.error.main, fontWeight: 600 },
  '& p[data-status]': { color: theme.palette.text.primary, fontWeight: 500 }
} ) );

export const InboxFooter = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing( 2 ),
  paddingTop: theme.spacing( 1 ),
  [theme.breakpoints.down( 'sm' )]: { alignItems: 'flex-start', flexDirection: 'column' }
} ) );

export const EmptyInbox = styled( Box )( ( { theme } ) => ( {
  minHeight: 240,
  display: 'grid',
  placeItems: 'center',
  padding: theme.spacing( 4 ),
  borderTop: `1px solid ${theme.palette.divider}`,
  borderBottom: `1px solid ${theme.palette.divider}`,
  textAlign: 'center'
} ) );

export const InboxCount = styled( Typography )( ( { theme } ) => ( {
  color: theme.palette.text.secondary,
  fontSize: '.82rem'
} ) );

export const TabLabel = styled( Box )( ( { theme } ) => ( {
  display: 'inline-flex',
  alignItems: 'center',
  gap: theme.spacing( 1 )
} ) );

// The count is the point of each tab: a pill that is ink when selected, red when
// messages wait for an answer, and faint when there is nothing.
export const TabCount = styled( Box )( ( { theme } ) => ( {
  minWidth: 24,
  height: 22,
  padding: theme.spacing( 0, .9 ),
  boxSizing: 'border-box',
  display: 'inline-grid',
  placeItems: 'center',
  borderRadius: 999,
  fontSize: '.8rem',
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
  color: theme.palette.text.primary,
  backgroundColor: alpha( theme.palette.text.primary, .1 ),
  '&[data-tone="selected"]': { color: theme.palette.background.default, backgroundColor: theme.palette.text.primary },
  '&[data-tone="alert"]': { color: theme.palette.error.contrastText || '#fff', backgroundColor: theme.palette.error.main },
  '&[data-tone="empty"]': { color: theme.palette.text.secondary, backgroundColor: 'transparent', border: `1px solid ${theme.palette.divider}` }
} ) );
