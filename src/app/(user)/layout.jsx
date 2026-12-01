import AnalyticsTracker from '@/features/analytics/components/AnalyticsTracker';
import ContentUnavailable from '@/features/content/components/ContentUnavailable';
import SiteContentProvider from '@/features/content/components/SiteContentProvider';
import { avatarIcons, fetchSiteContent } from '@/features/content/server';
import Header from '@/features/portfolio/components/Header';
import MotionKeyframes from '@/features/portfolio/components/MotionKeyframes';
import { LINKS } from '@/features/portfolio/constants/navigation';
import { PublicShell, SkipLink, ViewportMain } from '@/features/portfolio/styles/PublicLayout.styles';
import localFont from 'next/font/local';
import { connection } from 'next/server';
import { logger } from '@/server/observability';

const geistSans = localFont( { src: '../../shared/assets/fonts/GeistVF.woff', variable: '--font-portfolio-sans', display: 'swap' } );
const geistMono = localFont( { src: '../../shared/assets/fonts/GeistMonoVF.woff', variable: '--font-portfolio-mono', display: 'swap' } );

// Content is read from the database (cached five minutes, cleared on every admin save). The pages render on demand:
// `connection()` says so before the try, so Next's "render dynamically" signal is
// not caught and logged below as a content failure.
async function loadContent() {
  try {
    return await fetchSiteContent();
  } catch ( error ) {
    logger.error( 'site_content_unavailable', { error } );
    return null;
  }
}

// The search and link-preview description is the profile headline the owner edits.
// eslint-disable-next-line react-refresh/only-export-components
export async function generateMetadata() {
  await connection();
  const content = await loadContent();
  const description = content?.profile?.headline?.trim();
  const icons = await avatarIcons();
  return { ...( description && { description } ), ...( icons && { icons } ) };
}

export default async function RootLayout( { children } ) {
  await connection();
  const content = await loadContent();
  return (
    <PublicShell $sansFont={ geistSans.style.fontFamily } $monoFont={ geistMono.style.fontFamily }>
      <AnalyticsTracker />
      <MotionKeyframes/>
      <SkipLink href="#main-content">Skip to content</SkipLink>
      <Header links={ LINKS } name={ content?.profile?.name || undefined } title={ content?.profile?.role || undefined } avatar={ content?.profile?.avatar || '' } />
      <ViewportMain component="main" id="main-content" tabIndex="-1">
        { content ? <SiteContentProvider content={ content }>{ children }</SiteContentProvider> : <ContentUnavailable /> }
      </ViewportMain>
    </PublicShell>
  );
}
