'use client';

// Styles shared by the parts of the message dialog.
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

export const Section = styled( Box )( ( { theme } ) => ( { minWidth: 0, display: 'grid', gap: theme.spacing( 1.25 ) } ) );

export const SectionLabel = styled( Typography )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'baseline',
  gap: theme.spacing( 1 ),
  paddingBottom: theme.spacing( 1 ),
  borderBottom: `1px solid ${theme.palette.divider}`,
  color: theme.palette.text.primary,
  fontSize: '.9rem',
  fontWeight: 600,
  '& span': { color: theme.palette.text.secondary, fontWeight: 400 }
} ) );

export const DetailValue = styled( Typography )( ( { theme } ) => ( { color: theme.palette.text.primary, fontSize: '.9rem' } ) );

export { inkButtonSx } from '@/features/admin-shell/styles/Admin.styles';
