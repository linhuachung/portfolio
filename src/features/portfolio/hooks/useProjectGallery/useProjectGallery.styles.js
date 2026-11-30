'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';

// The tile the slider fits into; the slider only appears when it is big enough.
export const GalleryArea = styled( Box )( {
  flex: '1 1 0',
  minHeight: 0,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column'
} );

// Shown beside the project title when the summary leaves no room for the slider.
export const ImagesButton = styled( Button )( ( { theme } ) => ( {
  flexShrink: 0,
  minHeight: 26,
  // Overhangs the title line slightly instead of making it taller.
  marginBlock: -4,
  padding: '0 .55rem',
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 6,
  color: theme.palette.text.primary,
  fontSize: '.75rem',
  fontWeight: 500,
  lineHeight: 1,
  textTransform: 'none',
  '& .MuiButton-startIcon': { marginRight: 4, '& svg': { fontSize: 15 } }
} ) );

// The viewer: the images alone on a dark screen, no frame, no text.
export const Lightbox = styled( Dialog )( ( { theme } ) => ( {
  '& .MuiBackdrop-root': { backgroundColor: 'rgba(11, 12, 10, .92)' },
  '& .MuiDialog-paper': {
    width: '100vw',
    height: '100dvh',
    maxWidth: 'none',
    maxHeight: 'none',
    margin: 0,
    display: 'flex',
    padding: '48px 64px',
    borderRadius: 0,
    boxShadow: 'none',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    [theme.breakpoints.down( 'sm' )]: { padding: '56px 0 48px' }
  }
} ) );

export const CloseButton = styled( IconButton )( {
  position: 'absolute',
  top: 16,
  right: 16,
  zIndex: 2,
  width: 40,
  height: 40,
  color: '#fff',
  backgroundColor: 'rgba(255, 255, 255, .12)',
  '&:hover': { backgroundColor: 'rgba(255, 255, 255, .2)' },
  '&.Mui-focusVisible': { outline: '2px solid #fff', outlineOffset: 2 }
} );
