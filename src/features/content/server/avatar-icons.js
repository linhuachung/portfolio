import { fetchSiteContent } from './fetch-site-content';

// The browser tab shows the owner's photo: a new photo in the admin becomes the icon by itself
// (its address changes, so browsers fetch the new one). Served through the image optimizer, so
// the tab gets a small square image, not the full upload. No photo: the default favicon.
const optimized = ( src, width ) => `/_next/image?url=${encodeURIComponent( src )}&w=${width}&q=75`;

/** Metadata `icons` for the owner's photo, or undefined to keep the default favicon. */
export async function avatarIcons() {
  try {
    const avatar = ( await fetchSiteContent() )?.profile?.avatar;
    if ( !avatar ) {return undefined;}
    return { icon: [{ url: optimized( avatar, 64 ), sizes: '64x64' }], apple: [{ url: optimized( avatar, 256 ), sizes: '256x256' }] };
  } catch {
    return undefined;
  }
}
