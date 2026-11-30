'use client';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';

export const AdminShell = styled( Box, {
  shouldForwardProp: property => !['$sansFont', '$monoFont'].includes( property )
} )( ( { theme, $sansFont, $monoFont } ) => ( {
  '--portfolio-sans': $sansFont,
  '--portfolio-mono': $monoFont,
  // One visible keyboard focus ring for every link, button and accordion header in the admin.
  '& a:focus-visible, & button:focus-visible, & [role="button"]:focus-visible, & .MuiButtonBase-root.Mui-focusVisible': {
    outline: `2px solid ${theme.palette.text.primary}`,
    outlineOffset: 2
  },
  height: '100dvh',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  fontFamily: 'var(--portfolio-sans), Arial, sans-serif',
  '& .MuiTypography-root, & .MuiButton-root, & .MuiInputBase-root, & .MuiInputLabel-root, & .MuiMenuItem-root, & .MuiChip-root, & .MuiTab-root, & .MuiTableCell-root, & .MuiPaginationItem-root, & .MuiFormHelperText-root, & .MuiAlert-message, & .MuiListItemButton-root': {
    fontFamily: 'var(--portfolio-sans), Arial, sans-serif'
  }
} ) );
export const AdminSurface = styled( Paper )( ( { theme } ) => ( {
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 8,
  padding: theme.spacing( 3 ),
  color: theme.palette.text.primary,
  // Hairline panels on the page background, as on the public site.
  backgroundColor: 'transparent',
  // Dark-mode Paper adds an elevation tint through background-image.
  backgroundImage: 'none',
  boxShadow: 'none'
} ) );

export const AdminRow = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing( 2 )
} ) );

export const SectionHeading = styled( Typography )( ( { theme } ) => ( {
  margin: 0,
  paddingBottom: theme.spacing( 1.25 ),
  borderBottom: `1px solid ${theme.palette.divider}`,
  color: theme.palette.text.primary,
  fontSize: '1rem',
  fontWeight: 600
} ) );

export const FormSection = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gap: theme.spacing( 2 )
} ) );

export const StatusBadge = styled( Box, { shouldForwardProp: property => property !== '$status' } )( ( { theme, $status } ) => {
  const colors = {
    pending: theme.palette.warning.main,
    read: theme.palette.info.main,
    replied: theme.palette.success.main,
    archived: theme.palette.text.secondary
  };
  const color = colors[$status] || colors.pending;
  return { display: 'inline-flex', borderRadius: 6, padding: theme.spacing( .35, .8 ), color, backgroundColor: alpha( color, .13 ), fontSize: '.72rem', lineHeight: 1.2, textTransform: 'capitalize' };
} );

/** The dark "ink" button for the one main action on a screen, in both themes. */
export const inkButtonSx = {
  bgcolor: 'text.primary',
  color: 'background.default',
  boxShadow: 'none',
  '&:hover': { bgcolor: 'text.primary', opacity: .9, boxShadow: 'none' },
  '&.Mui-disabled': { bgcolor: 'action.disabledBackground', color: 'text.disabled' }
};
