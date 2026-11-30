'use client';

import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import ListItemButton from '@mui/material/ListItemButton';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';

export const drawerWidth = 232;
const MOBILE_BAR_HEIGHT = 56;

export const ShellFrame = styled( Box )( ( { theme } ) => ( {
  position: 'relative',
  width: '100%',
  height: '100%',
  minHeight: 0,
  display: 'flex',
  overflow: 'hidden',
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.default
} ) );

// The navigation sits on the page colour, separated by a hairline, like the public site.
export const ShellDrawer = styled( Drawer )( ( { theme } ) => ( {
  width: drawerWidth,
  flexShrink: 0,
  '& .MuiDrawer-paper': {
    width: drawerWidth,
    borderRight: `1px solid ${theme.palette.divider}`,
    color: theme.palette.text.primary,
    backgroundColor: theme.palette.background.default,
    backgroundImage: 'none'
  }
} ) );

export const DrawerHeader = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing( 1.25 ),
  padding: theme.spacing( 3, 2.25, 2.5 )
} ) );

export const BrandMark = styled( Avatar )( ( { theme } ) => ( {
  width: 28,
  height: 28,
  fontSize: '.75rem',
  color: theme.palette.text.primary,
  backgroundColor: alpha( theme.palette.text.primary, .1 ),
  '& .MuiAvatar-img': { objectFit: 'cover' }
} ) );

export const BrandCopy = styled( Typography )( ( { theme } ) => ( {
  color: theme.palette.text.primary,
  fontSize: '.92rem',
  fontWeight: 600,
  whiteSpace: 'nowrap',
  '& span': { color: theme.palette.text.secondary, fontWeight: 400 }
} ) );

export const Navigation = styled( Box )( ( { theme } ) => ( {
  flex: 1,
  minHeight: 0,
  overflowY: 'auto',
  padding: theme.spacing( 0, 1.5 )
} ) );

export const GroupLabel = styled( Typography )( ( { theme } ) => ( {
  padding: theme.spacing( 2, 1.25, .5 ),
  color: theme.palette.text.secondary,
  fontSize: '.75rem'
} ) );

export const NavigationItem = styled( ListItemButton )( ( { theme } ) => ( {
  minHeight: 36,
  gap: theme.spacing( 1 ),
  marginBottom: 2,
  borderRadius: 6,
  paddingInline: theme.spacing( 1.25 ),
  color: theme.palette.text.primary,
  fontSize: '.9rem',
  '&:hover': { backgroundColor: alpha( theme.palette.text.primary, .05 ) },
  '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: alpha( theme.palette.text.primary, .08 ), fontWeight: 600 }
} ) );

export const NavCount = styled( Box )( ( { theme } ) => ( {
  marginLeft: 'auto',
  color: theme.palette.error.main,
  fontFamily: 'var(--portfolio-mono), monospace',
  fontSize: '.78rem',
  fontWeight: 600
} ) );

export const DrawerFooter = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  justifyItems: 'start',
  gap: 2,
  padding: theme.spacing( 1.5, 1.5, 2.5 ),
  '& .MuiButton-root': { minHeight: 34, paddingInline: theme.spacing( 1.25 ), color: theme.palette.text.primary, fontSize: '.88rem', fontWeight: 500 }
} ) );

// Desktop pages carry their own headings, so the bar only exists on narrow screens.
export const TopBar = styled( AppBar )( ( { theme } ) => ( {
  width: 'auto',
  left: 0,
  right: 0,
  borderBottom: `1px solid ${theme.palette.divider}`,
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.default,
  backgroundImage: 'none',
  boxShadow: 'none'
} ) );

export const TopBarToolbar = styled( Toolbar )( ( { theme } ) => ( {
  minHeight: `${MOBILE_BAR_HEIGHT}px !important`,
  gap: theme.spacing( 1 ),
  paddingInline: `${theme.spacing( 1.5 )} !important`
} ) );

export const PageName = styled( Typography )( {
  minWidth: 0,
  overflow: 'hidden',
  fontSize: '.95rem',
  fontWeight: 600,
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap'
} );

export const MainStage = styled( Box )( {
  flex: 1,
  width: 'auto',
  height: '100%',
  minWidth: 0,
  paddingTop: MOBILE_BAR_HEIGHT,
  overflowX: 'hidden',
  overflowY: 'auto',
  '@media (min-width: 1024px)': { paddingTop: 0 }
} );
