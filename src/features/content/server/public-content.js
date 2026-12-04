import { getOwnerAvatar } from '@/features/profile/server';
import { withoutHidden } from '../utils/visibility.js';
import { getSiteContent } from './site-content-service';

/**
 * The public payload: every content section plus the owner's photo (stored on the owner
 * account, not in a section). One builder for /api/content and for the pages, so both always
 * serve the same shape. Roles and projects the owner hid are left out here, never sent. `stale` is true when the database failed and the last good copy is used.
 */
export async function readPublicContent() {
  const [{ content, updatedAt, stale }, avatar] = await Promise.all( [getSiteContent(), getOwnerAvatar()] );
  return { data: { ...withoutHidden( content ), profile: { ...content.profile, avatar }, updatedAt }, stale };
}
