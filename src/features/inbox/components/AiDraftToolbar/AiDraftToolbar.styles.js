'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const AiToolbar = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gap: theme.spacing( 1 ),
  '& > p': { color: theme.palette.text.secondary, fontSize: '.8rem', lineHeight: 1.45 }
} ) );
