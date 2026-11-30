'use client';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import InputBase from '@mui/material/InputBase';
import { alpha, styled } from '@mui/material/styles';

export const GalleryRoot = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gap: theme.spacing( 1.25 ),
  // While files are dragged over the field, the whole field lights up as one drop target.
  '&[data-dropping] [data-dropzone]': { borderColor: theme.palette.text.primary, backgroundColor: alpha( theme.palette.text.primary, .06 ) }
} ) );

export const GalleryGrid = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(176px, 1fr))',
  gap: theme.spacing( 1.5 ),
  margin: 0,
  padding: 0,
  listStyle: 'none'
} ) );

export const ImageCard = styled( Box )( ( { theme } ) => ( {
  minWidth: 0,
  display: 'grid',
  alignContent: 'start',
  gap: theme.spacing( 1 ),
  padding: theme.spacing( 1 ),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 8,
  backgroundColor: theme.palette.background.paper,
  '&[draggable="true"]': { cursor: 'grab' },
  '&[data-dragging]': { opacity: .45 },
  '&[data-over]': { borderColor: theme.palette.text.primary, boxShadow: `inset 0 0 0 1px ${theme.palette.text.primary}` },
  '&[data-failed]': { borderColor: theme.palette.error.main }
} ) );

export const Thumb = styled( Box )( ( { theme } ) => ( {
  position: 'relative',
  aspectRatio: '16 / 10',
  overflow: 'hidden',
  borderRadius: 6,
  backgroundColor: alpha( theme.palette.text.primary, .06 ),
  '& > img': { width: '100%', height: '100%', display: 'block', objectFit: 'cover' }
} ) );

// Small labels over the thumbnail: "Cover" on the first image, the position on the rest.
export const ThumbBadge = styled( Box )( ( { theme } ) => ( {
  position: 'absolute',
  top: 6,
  left: 6,
  padding: '1px 7px',
  borderRadius: 999,
  color: theme.palette.background.default,
  backgroundColor: alpha( theme.palette.text.primary, .82 ),
  fontSize: '.72rem',
  fontWeight: 600,
  lineHeight: 1.6
} ) );

export const ThumbOverlay = styled( Box )( ( { theme } ) => ( {
  position: 'absolute',
  inset: 0,
  display: 'grid',
  placeItems: 'center',
  color: theme.palette.text.primary,
  backgroundColor: alpha( theme.palette.background.paper, .7 )
} ) );

export const CardActions = styled( Box )( {
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  '& > :last-child': { marginLeft: 'auto' }
} );

export const DropZone = styled( ButtonBase )( ( { theme } ) => ( {
  minHeight: 176,
  display: 'grid',
  placeContent: 'center',
  justifyItems: 'center',
  gap: theme.spacing( .5 ),
  padding: theme.spacing( 2 ),
  border: `1px dashed ${alpha( theme.palette.text.primary, .35 )}`,
  borderRadius: 8,
  color: theme.palette.text.secondary,
  fontFamily: 'inherit',
  fontSize: '.84rem',
  textAlign: 'center',
  transition: theme.transitions.create( ['border-color', 'background-color'], { duration: 150 } ),
  '& strong, & [data-strong]': { color: theme.palette.text.primary, fontWeight: 600, fontSize: '.9rem' },
  '& svg': { color: theme.palette.text.primary },
  '&:hover': { borderColor: theme.palette.text.primary, backgroundColor: alpha( theme.palette.text.primary, .03 ) },
  '&.Mui-focusVisible': { outline: `2px solid ${theme.palette.text.primary}`, outlineOffset: 2 },
  '&.Mui-disabled': { opacity: .5 }
} ) );

export const HiddenInput = styled( InputBase )( { display: 'none' } );
