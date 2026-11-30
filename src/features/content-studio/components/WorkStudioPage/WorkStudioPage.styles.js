'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const RoleSection = styled( Box )( ( { theme } ) => ( {
  '& > .MuiAccordion-root': {
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 10,
    // The page colour, like the other admin lists: the status badges keep their contrast.
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    '&::before': { display: 'none' }
  },
  '& .MuiAccordionSummary-root': { minHeight: 72, paddingInline: theme.spacing( 2 ) },
  '& .MuiAccordionDetails-root': { padding: theme.spacing( 0, 2, 2 ) }
} ) );

export const RoleHeader = styled( Box )( ( { theme } ) => ( {
  flex: 1,
  minWidth: 0,
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr) auto',
  alignItems: 'center',
  gap: theme.spacing( 1.5 ),
  marginRight: theme.spacing( 1 ),
  '& h2': { margin: 0, fontSize: '1rem', fontWeight: 600 },
  '& p': { margin: 0, color: theme.palette.text.secondary, fontSize: '.85rem' },
  '& [data-meta]': { display: 'flex', alignItems: 'center', gap: theme.spacing( 1 ), color: theme.palette.text.secondary, fontSize: '.82rem' },
  [theme.breakpoints.down( 'sm' )]: { gridTemplateColumns: 'auto minmax(0, 1fr)', '& [data-meta]': { gridColumn: '2' } }
} ) );

export const ProjectList = styled( Box )( {
  display: 'grid',
  margin: 0,
  padding: 0,
  listStyle: 'none'
} );

export const ProjectRow = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: '2.25rem minmax(0, 1fr) auto auto',
  alignItems: 'center',
  gap: theme.spacing( 1.5 ),
  padding: theme.spacing( 1.25, 0 ),
  borderTop: `1px solid ${theme.palette.divider}`,
  '& [data-number]': { color: theme.palette.text.secondary, fontFamily: 'var(--admin-mono, monospace)', fontSize: '.8rem' },
  '& h3': { margin: 0, fontSize: '.95rem', fontWeight: 600 },
  '& p': { margin: 0, color: theme.palette.text.secondary, fontSize: '.82rem' },
  '& [data-meta]': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: theme.spacing( .75 ), color: theme.palette.text.secondary, fontSize: '.8rem' },
  '& [data-actions]': { display: 'flex', alignItems: 'center', gap: theme.spacing( .5 ) },
  [theme.breakpoints.down( 'md' )]: {
    gridTemplateColumns: '2rem minmax(0, 1fr) auto',
    '& [data-meta]': { gridColumn: '2 / -1', gridRow: 2, justifyContent: 'flex-start' }
  }
} ) );

// Phones: the two add actions stay at hand at the bottom of the screen.
export const AddBar = styled( Box )( ( { theme } ) => ( {
  display: 'none',
  [theme.breakpoints.down( 'sm' )]: {
    position: 'sticky',
    bottom: 0,
    zIndex: 2,
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: theme.spacing( 1 ),
    padding: theme.spacing( 1, 0 ),
    backgroundColor: theme.palette.background.default,
    borderTop: `1px solid ${theme.palette.divider}`,
    '& .MuiButton-root': { minHeight: 44 }
  }
} ) );
