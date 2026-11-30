'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

export const ComposerHead = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing( 1 ),
  paddingBottom: theme.spacing( 1 ),
  borderBottom: `1px solid ${theme.palette.divider}`,
  '& h3': { flex: 1, margin: 0, fontSize: '.9rem', fontWeight: 600 }
} ) );

// Looks like the email the recipient gets: header lines, greeting, body, signature.
export const EmailFrame = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  flexDirection: 'column',
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 8,
  backgroundColor: theme.palette.control?.surface || theme.palette.background.paper,
  '& .MuiOutlinedInput-root': { padding: 0, backgroundColor: 'transparent' },
  '& .MuiOutlinedInput-notchedOutline': { border: 0 },
  '& .MuiInputBase-root.Mui-disabled': { opacity: .6 }
} ) );

export const EmailLine = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: '64px minmax(0, 1fr)',
  gap: theme.spacing( 1 ),
  padding: theme.spacing( 1, 2 ),
  borderBottom: `1px solid ${theme.palette.divider}`,
  fontSize: '.88rem',
  '& span:first-of-type': { color: theme.palette.text.secondary },
  '& span:last-of-type': { minWidth: 0, overflowWrap: 'anywhere' }
} ) );

export const EmailStatic = styled( Typography )( ( { theme } ) => ( {
  display: 'grid',
  color: theme.palette.text.secondary,
  fontSize: '.95rem',
  lineHeight: 1.65,
  '& span:first-of-type': { marginTop: theme.spacing( 1 ), color: theme.palette.text.primary, fontWeight: 600 },
  // Fixed text from the email template: read-only, so it is set apart from the field.
  '&[data-auto]': { padding: theme.spacing( .5, 1 ), borderLeft: `2px solid ${theme.palette.divider}` }
} ) );

export const ComposerFooter = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing( 1 ),
  flexWrap: 'wrap',
  '& > p': { flex: 1, color: theme.palette.text.secondary, fontSize: '.82rem' }
} ) );
