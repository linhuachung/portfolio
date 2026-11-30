'use client';

import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

export const AnsweredRoot = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  justifyItems: 'start',
  alignContent: 'start',
  gap: theme.spacing( 1.25 ),
  padding: theme.spacing( 2.5 ),
  borderRadius: 10,
  border: `1px solid ${theme.palette.divider}`,
  '& > div:first-of-type': { display: 'flex', alignItems: 'center', gap: theme.spacing( 1 ) },
  '& svg': { fontSize: '1.4rem' },
  '& h3': { margin: 0, fontSize: '1.05rem', fontWeight: 600 },
  // Body text in the primary ink: secondary grey on a tinted panel is too faint.
  '& p': { color: theme.palette.text.primary, fontSize: '.92rem', lineHeight: 1.6 },
  '& strong': { color: theme.palette.text.primary, fontWeight: 600 },
  '& p[data-note]': { color: theme.palette.text.primary, fontWeight: 500 },
  '& .MuiButton-root': { marginTop: theme.spacing( .5 ) },
  '&[data-state="sent"]': {
    borderColor: alpha( theme.palette.primary.main, .45 ),
    backgroundColor: alpha( theme.palette.primary.main, .06 ),
    '& > div:first-of-type': { color: theme.palette.primary.main }
  },
  '&[data-state="unsent"]': {
    borderColor: alpha( theme.palette.warning.main, .55 ),
    backgroundColor: alpha( theme.palette.warning.main, .08 ),
    '& > div:first-of-type': { color: theme.palette.warning.main }
  }
} ) );
