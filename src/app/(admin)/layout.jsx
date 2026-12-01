import { avatarIcons } from '@/features/content/server';
import { connection } from 'next/server';

// Admin pages carry their own tab title, are never indexed, and show the owner's photo as the icon.
// eslint-disable-next-line react-refresh/only-export-components
export async function generateMetadata() {
  await connection();
  const icons = await avatarIcons();
  return {
    title: { default: 'Admin', template: '%s — Admin' },
    robots: { index: false, follow: false },
    ...( icons && { icons } )
  };
}

export default function AdminGroupLayout( { children } ) {
  return children;
}
