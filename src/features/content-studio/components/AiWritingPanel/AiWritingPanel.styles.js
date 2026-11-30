'use client';

import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

export const PanelRoot = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gap: theme.spacing( 1.25 ),
  padding: theme.spacing( 1.75 ),
  border: `1px dashed ${alpha( theme.palette.text.primary, .25 )}`,
  borderRadius: 10,
  '& [data-head]': { display: 'flex', alignItems: 'center', gap: theme.spacing( 1 ), '& h4': { margin: 0, fontSize: '.9rem', fontWeight: 600 } },
  '& [data-buttons]': { display: 'flex', flexWrap: 'wrap', gap: theme.spacing( 1 ), '& .MuiButton-root': { minHeight: 36, textTransform: 'none' } },
  '& [data-disclosure]': { margin: 0, color: theme.palette.text.secondary, fontSize: '.78rem' },
  '& [data-sent]': { margin: 0, maxHeight: 180, overflow: 'auto', padding: theme.spacing( 1 ), borderRadius: 6, backgroundColor: alpha( theme.palette.text.primary, .05 ), fontSize: '.72rem', whiteSpace: 'pre-wrap' }
} ) );

export const OptionCard = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gap: theme.spacing( 1 ),
  padding: theme.spacing( 1.5 ),
  borderRadius: 8,
  backgroundColor: alpha( theme.palette.text.primary, .04 ),
  '& [data-title]': { margin: 0, color: theme.palette.text.secondary, fontSize: '.75rem', fontWeight: 600, letterSpacing: '.02em' },
  '& [data-option]': {
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    alignItems: 'start',
    gap: theme.spacing( .5 ),
    padding: theme.spacing( .75 ),
    borderRadius: 6,
    fontSize: '.9rem',
    lineHeight: 1.5,
    '&[data-selected]': { backgroundColor: alpha( theme.palette.text.primary, .05 ) },
    '& p': { margin: 0 }
  },
  '& [data-option] > :only-child': { gridColumn: '1 / -1' },
  '& [data-flags]': {
    display: 'grid',
    gap: 0,
    padding: theme.spacing( 1 ),
    borderRadius: 6,
    border: `1px solid ${alpha( theme.palette.warning.main, .5 )}`,
    '& > p': { margin: 0, color: theme.palette.text.secondary, fontSize: '.8rem' },
    '& .MuiFormControlLabel-label': { fontSize: '.85rem' }
  },
  '& [data-actions]': { display: 'flex', flexWrap: 'wrap', gap: theme.spacing( .75 ), '& .MuiButton-root': { minHeight: 36, textTransform: 'none' } }
} ) );

// Polish shows what changed: removed words struck through, new words underlined (not colour alone).
export const DiffText = styled( Box )( ( { theme } ) => ( {
  gridColumn: '1 / -1',
  '& del': { color: theme.palette.text.secondary, textDecorationThickness: 1 },
  '& ins': { textDecoration: 'underline', textDecorationThickness: 2, textUnderlineOffset: 3, backgroundColor: alpha( theme.palette.success.main, .12 ) }
} ) );
