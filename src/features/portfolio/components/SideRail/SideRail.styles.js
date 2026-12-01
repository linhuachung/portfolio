'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { alpha, styled } from '@mui/material/styles';
import { enterChildren } from '../../styles/motion';

// The numbered list down the left of a page. Below `$horizontalAt` (a media query) it becomes a
// row of tabs above the content; the item layout for that row lives here too, so one query moves both.
export const RailList = styled( Box, { shouldForwardProp: prop => prop !== '$horizontalAt' } )( ( { theme, $horizontalAt } ) => ( {
  ...enterChildren( { count: 6, step: 80, base: 120, duration: 460 } ),
  display: 'grid',
  alignContent: 'start',
  margin: 0,
  padding: '0 0 1rem 0',
  listStyle: 'none',
  borderRight: `1px solid ${theme.palette.divider}`,
  ...( $horizontalAt && {
    [$horizontalAt]: {
      gridAutoFlow: 'column',
      gridAutoColumns: 'minmax(0, 1fr)',
      paddingBottom: 0,
      borderRight: 0,
      borderBottom: `1px solid ${theme.palette.divider}`,
      '& [data-rail-item]': {
        minHeight: 44,
        gridTemplateColumns: '1.6rem minmax(0, 1fr)',
        justifyItems: 'start',
        borderTop: 0,
        margin: 0,
        padding: '.35rem .5rem',
        fontSize: '.8125rem',
        lineHeight: 1.15
      },
      // A shorter label, when the entry has one, takes over in the row.
      '& [data-rail-item][data-has-compact] [data-rail-label]': { display: 'none' },
      '& [data-rail-compact]': { display: 'block', whiteSpace: 'nowrap' }
    }
  } )
} ) );

const ACTIVE = '&[aria-selected="true"], &[aria-current="page"]';

export const RailItemButton = styled( Button )( ( { theme } ) => ( {
  width: '100%',
  minWidth: 0,
  minHeight: 56,
  display: 'grid',
  gridTemplateColumns: '2.1rem 1fr',
  alignItems: 'center',
  justifyContent: 'initial',
  borderTop: `1px solid ${theme.palette.divider}`,
  borderRadius: 8,
  padding: '.5rem 1rem .5rem 1rem',
  margin: '0 0 .2rem 0',
  color: theme.palette.text.secondary,
  textAlign: 'left',
  textTransform: 'none',
  fontSize: '.9375rem',
  transition: 'color 200ms ease, background-color 240ms ease',
  '& [data-rail-number]': { color: theme.palette.text.secondary, fontFamily: 'var(--portfolio-mono), monospace', fontSize: '.6875rem', lineHeight: 1 },
  '& [data-rail-label], & [data-rail-compact]': { fontSize: 'inherit', lineHeight: 'inherit' },
  '& [data-rail-compact]': { display: 'none' },
  '&:hover': { color: theme.palette.text.primary, backgroundColor: theme.palette.action.hover },
  [ACTIVE]: { color: theme.palette.text.primary, fontWeight: 620, backgroundColor: alpha( theme.palette.primary.main, .08 ) },
  '&[aria-selected="true"] [data-rail-number], &[aria-current="page"] [data-rail-number]': { color: theme.palette.primary.main }
} ) );
