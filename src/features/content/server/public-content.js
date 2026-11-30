import { getOwnerAvatar } from '@/features/profile/server';
import { getSiteContent } from './site-content-service';

/**
 * The public payload: every content section plus the owner's photo (stored on the owner
 * account, not in a section). One builder for /api/content and for the pages, so both always
 * serve the same shape. `stale` is true when the database failed and the last good copy is used.
 */
export async function readPublicContent() {
  const [{ content, updatedAt, stale }, avatar] = await Promise.all( [getSiteContent(), getOwnerAvatar()] );
  return { data: { ...content, profile: { ...content.profile, avatar }, updatedAt }, stale };
}
