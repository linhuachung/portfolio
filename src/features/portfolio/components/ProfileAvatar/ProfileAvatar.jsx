'use client';

import Box from '@mui/material/Box';
import Image from 'next/image';
import useSiteContent from '@/features/content/hooks/useSiteContent';
import { AvatarImage, Ring, RingFrame } from './ProfileAvatar.styles';

/**
 * The owner's photo from admin, with initials until it loads or when none is uploaded.
 * Decorative: the name is always printed beside it.
 *
 * The address comes with the server-rendered content (no request after the page loads), and
 * the image goes through Next's optimizer: resized for this size, served from this site and
 * cached, so a reload reuses it. `priority` preloads it where it is above the fold.
 * `ring` adds the animated dashed frame (the home card), following the photo's rounded square.
 */
export default function ProfileAvatar( { size = 84, priority = false, ring = false, ...props } ) {
  const { profile } = useSiteContent();
  const avatar = profile?.avatar || '';
  const photo = (
    <AvatarImage alt="" aria-hidden="true" variant="rounded" $size={ size } $ring={ ring } { ...props }>
      LC
      { avatar && (
        <Box
          component={ Image }
          src={ avatar }
          alt=""
          fill
          sizes={ `${size}px` }
          priority={ priority }
          sx={ { objectFit: 'cover' } }
        />
      ) }
    </AvatarImage>
  );
  if ( !ring ) {return photo;}
  return (
    <RingFrame>
      { photo }
      { /* A rounded square drawn in a 100-unit box; pathLength makes the dash rhythm size-independent. */ }
      <Ring component="svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <Box component="rect" x="1.5" y="1.5" width="97" height="97" rx="24" pathLength="100" vectorEffect="non-scaling-stroke" />
      </Ring>
    </RingFrame>
  );
}
