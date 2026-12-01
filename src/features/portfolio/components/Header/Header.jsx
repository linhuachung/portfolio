'use client';

import MobileNav from '../MobileNav';
import Nav from '../Nav';
import Box from '@mui/material/Box';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLink, BrandName, DesktopActions, HeaderCta, HeaderInner, MobileActions, MobileCta, SiteHeader } from '../../styles/Navigation.styles';
import ProfileAvatar from '../ProfileAvatar';
import ThemeToggle from '../ThemeToggle';

/** Public site header. The admin area has its own navigation shell. */
// The name and title come from Site text (profile); the defaults cover a missing profile.
function Header( { links, name = 'Lin Hua Chung', title = 'Frontend Engineer', avatar = '' } ) {
  const onContact = usePathname() === '/contact' ? 'page' : undefined;
  // Contact has a dedicated call-to-action button on desktop.
  const desktopLinks = links.filter( link => link.path !== '/contact' );

  return (
    <SiteHeader component="header">
      <HeaderInner>
        <BrandLink component={ NextLink } href="/" aria-label={ `${name}, home` }>
          <ProfileAvatar src={ avatar } size={ 34 } ring ringGap={ 4 } priority data-mark/>
          <BrandName component="span" aria-hidden="true">
            <Box component="span">{ name }</Box>
            <Box component="span">{ title }</Box>
          </BrandName>
        </BrandLink>
        <DesktopActions>
          <Nav links={ desktopLinks } />
          <ThemeToggle />
          <HeaderCta component={ NextLink } href="/contact" aria-current={ onContact }>Contact</HeaderCta>
        </DesktopActions>

        <MobileActions>
          <ThemeToggle />
          <MobileCta component={ NextLink } href="/contact" aria-current={ onContact }>Contact</MobileCta>
          <MobileNav links={ links } name={ name } title={ title } avatar={ avatar } />
        </MobileActions>
      </HeaderInner>
    </SiteHeader>
  );
}

export default Header;
