'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';

const PLOT_HEIGHT = 170;

export const Legend = styled( Typography )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing( .75 ),
  color: theme.palette.text.secondary,
  fontSize: '.8rem',
  '& span': { width: 10, height: 10, marginLeft: theme.spacing( 1 ), borderRadius: 2, backgroundColor: theme.palette.text.primary },
  '& span[data-key="cv"]': { borderRadius: '50%', backgroundColor: theme.palette.primary.main }
} ) );

export const Plot = styled( Box )( ( { theme } ) => ( {
  position: 'relative',
  height: PLOT_HEIGHT,
  marginTop: theme.spacing( 2.5 ),
  borderBottom: `1px solid ${alpha( theme.palette.text.primary, .35 )}`,
  backgroundImage: `linear-gradient(${theme.palette.divider} 1px, transparent 1px)`,
  backgroundSize: `100% ${PLOT_HEIGHT / 2}px`
} ) );

export const ScaleLabel = styled( Box )( ( { theme } ) => ( {
  position: 'absolute',
  top: -18,
  left: 0,
  color: theme.palette.text.secondary,
  fontFamily: 'var(--portfolio-mono), monospace',
  fontSize: '.72rem'
} ) );

export const Bars = styled( Box )( {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'flex-end',
  gap: 3
} );

export const BarColumn = styled( Box )( {
  flex: 1,
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 3
} );

export const Bar = styled( Box )( ( { theme } ) => ( {
  width: '100%',
  maxWidth: 22,
  minHeight: 2,
  borderRadius: '2px 2px 0 0',
  backgroundColor: theme.palette.text.primary,
  '&[data-empty]': { backgroundColor: alpha( theme.palette.text.primary, .12 ) }
} ) );

export const CvMark = styled( Box )( ( { theme } ) => ( {
  width: 7,
  height: 7,
  flexShrink: 0,
  borderRadius: '50%',
  backgroundColor: theme.palette.primary.main
} ) );

export const Axis = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  justifyContent: 'space-between',
  paddingTop: theme.spacing( .75 ),
  fontFamily: 'var(--portfolio-mono), monospace'
} ) );
