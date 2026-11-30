'use client';

import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import axiosInstance from '@/shared/api/http-client';
import { ADMIN_ENDPOINT } from '@/shared/api/endpoints';
import Toast from '@/shared/components/Toast';
import { TOAST_STATUS } from '@/shared/constants/toast';
import { SkipLink } from '@/features/portfolio/styles/PublicLayout.styles';
import { ADMIN_LINKS } from '../../constants/navigation';
import ThemeSwitch from '../ThemeSwitch';
import useTheme from '@/shared/hooks/useTheme';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BrandCopy,
  BrandMark,
  DrawerFooter,
  DrawerHeader,
  GroupLabel,
  MainStage,
  NavCount,
  Navigation,
  NavigationItem,
  PageName,
  ShellDrawer,
  ShellFrame,
  TopBar,
  TopBarToolbar
} from './AdminNavigationShell.styles';

function isActiveRoute( pathname, path ) {
  return path === '/admin' ? pathname === path : pathname.startsWith( path );
}

export default function AdminNavigationShell( { children } ) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState( false );
  const [loggingOut, setLoggingOut] = useState( false );
  const [pendingCount, setPendingCount] = useState( 0 );
  const [profileAvatar, setProfileAvatar] = useState( '' );

  const loadPendingCount = useCallback( async () => {
    try {
      const response = await axiosInstance.get( '/api/admin/contact/summary' );
      setPendingCount( response?.data?.needsReply || 0 );
    } catch {
      setPendingCount( 0 );
    }
  }, [] );

  const loadProfileAvatar = useCallback( async () => {
    try {
      const response = await axiosInstance.get( ADMIN_ENDPOINT.USER );
      setProfileAvatar( response?.data?.avatar || '' );
    } catch {
      setProfileAvatar( '' );
    }
  }, [] );

  useEffect( () => {
    loadPendingCount();
    const timer = window.setInterval( loadPendingCount, 30000 );
    window.addEventListener( 'portfolio:inbox-updated', loadPendingCount );
    return () => {
      window.clearInterval( timer );
      window.removeEventListener( 'portfolio:inbox-updated', loadPendingCount );
    };
  }, [loadPendingCount, pathname] );

  useEffect( () => {
    const handleProfileUpdated = event => {
      if ( typeof event.detail?.avatar === 'string' ) {
        setProfileAvatar( event.detail.avatar );
        return;
      }
      loadProfileAvatar();
    };

    loadProfileAvatar();
    window.addEventListener( 'portfolio:profile-updated', handleProfileUpdated );
    return () => window.removeEventListener( 'portfolio:profile-updated', handleProfileUpdated );
  }, [loadProfileAvatar] );

  const currentPage = ADMIN_LINKS.find( link => isActiveRoute( pathname, link.path ) )?.name || 'Admin';
  const groups = useMemo( () => ADMIN_LINKS.reduce( ( result, link ) => {
    const group = link.group || 'Workspace';
    result[group] = [...( result[group] || [] ), link];
    return result;
  }, {} ), [] );

  const handleLogout = async () => {
    if ( loggingOut ) {return;}
    setLoggingOut( true );
    try {
      const response = await fetch( ADMIN_ENDPOINT.LOGOUT, { method: 'POST', credentials: 'include' } );
      if ( !response.ok ) {throw new Error( 'logout failed' );}
      router.replace( '/admin/login' );
      router.refresh();
    } catch {
      // Still signed in: say so instead of pretending the session ended.
      Toast( { title: 'Could not sign out. Check your connection and try again.', type: TOAST_STATUS.error } );
    } finally {
      setLoggingOut( false );
    }
  };

  const drawer = (
    <Box sx={ { height: '100%', display: 'flex', flexDirection: 'column' } }>
      <DrawerHeader>
        <BrandMark data-testid="admin-brand-avatar" src={ profileAvatar || undefined } alt="" aria-hidden="true" />
        <BrandCopy component="p">
          Lin Hua Chung
          { ' ' }
          <Box component="span">/ admin</Box>
        </BrandCopy>
      </DrawerHeader>
      <Navigation component="nav" aria-label="Admin navigation">
        { Object.entries( groups ).map( ( [group, links] ) => (
          <List key={ group } component="div" disablePadding subheader={ <GroupLabel component="p">{ group }</GroupLabel> }>
            { links.map( link => {
              const selected = isActiveRoute( pathname, link.path );
              const showCount = link.name === 'Inbox' && pendingCount > 0;
              return (
                <NavigationItem
                  key={ link.path }
                  component={ NextLink }
                  href={ link.path }
                  selected={ selected }
                  aria-current={ selected ? 'page' : undefined }
                  aria-label={ showCount ? `Inbox, ${pendingCount} waiting for a reply` : undefined }
                  onClick={ () => setMobileOpen( false ) }
                >
                  { link.name }
                  { showCount && <NavCount component="span" aria-hidden="true">{ pendingCount > 99 ? '99+' : pendingCount }</NavCount> }
                </NavigationItem>
              );
            } ) }
          </List>
        ) ) }
      </Navigation>
      <DrawerFooter>
        <ThemeSwitch dark={ theme === 'dark' } onToggle={ toggleTheme } />
        <Button component={ NextLink } href="/" target="_blank" rel="noreferrer">chunglh.com ↗</Button>
        <Button onClick={ handleLogout } disabled={ loggingOut }>{ loggingOut ? 'Signing out…' : 'Sign out' }</Button>
      </DrawerFooter>
    </Box>
  );

  return (
    <ShellFrame>
      <SkipLink href="#admin-main">Skip to content</SkipLink>
      <TopBar position="absolute" sx={ { '@media (min-width: 1024px)': { display: 'none' } } }>
        <TopBarToolbar>
          <IconButton onClick={ () => setMobileOpen( true ) } aria-label="Open admin navigation" aria-expanded={ mobileOpen } aria-controls="admin-mobile-navigation">
            <MenuOutlinedIcon />
          </IconButton>
          <PageName component="p" sx={ { flex: 1 } }>{ currentPage }</PageName>
          { pendingCount > 0 && (
            <Button component={ NextLink } href="/admin/contact" size="small" color="error">
              { pendingCount }
              { ' ' }
              to answer
            </Button>
          ) }
        </TopBarToolbar>
      </TopBar>
      <ShellDrawer variant="permanent" open sx={ { display: 'none', '@media (min-width: 1024px)': { display: 'block' } } }>{ drawer }</ShellDrawer>
      <ShellDrawer variant="temporary" open={ mobileOpen } onClose={ () => setMobileOpen( false ) } ModalProps={ { keepMounted: true, disablePortal: true } } slotProps={ { paper: { id: 'admin-mobile-navigation', 'aria-label': 'Admin navigation menu' } } } sx={ { display: 'block', '@media (min-width: 1024px)': { display: 'none' } } }>{ drawer }</ShellDrawer>
      <MainStage component="main" id="admin-main" tabIndex={ -1 } sx={ { '&:focus': { outline: 'none' } } }>{ children }</MainStage>
    </ShellFrame>
  );
}
