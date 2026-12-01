'use client';

import Typography from '@mui/material/Typography';
import { RailItemButton, RailList } from './SideRail.styles';

/**
 * The numbered list of sections down the left of a page (Resume, Expertise). Below `horizontalAt`
 * (a media query) it becomes a row of tabs above the content. The page chooses the element and
 * role: a tablist (`component="ol"`, `role="tablist"`) or a navigation (`component="nav"`).
 */
export function SideRail( { horizontalAt, children, ...props } ) {
  return <RailList $horizontalAt={ horizontalAt } { ...props }>{ children }</RailList>;
}

/**
 * One entry: its number, its label, and an optional shorter label for the narrow row.
 * It shows as active when `aria-selected` (a tab) or `aria-current="page"` (a link-like button) says so.
 */
export function SideRailItem( { number, label, compactLabel, ...props } ) {
  return (
    <RailItemButton type="button" data-rail-item data-has-compact={ compactLabel ? '' : undefined } { ...props }>
      <Typography component="span" data-rail-number>{ number }</Typography>
      <Typography component="span" data-rail-label>{ label }</Typography>
      { compactLabel && <Typography component="span" data-rail-compact>{ compactLabel }</Typography> }
    </RailItemButton>
  );
}
