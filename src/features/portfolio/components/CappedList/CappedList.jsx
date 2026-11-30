'use client';

import Box from '@mui/material/Box';
import { Children } from 'react';
import useScrollAfter from '../../hooks/useScrollAfter';

/**
 * A list that is never cut short: every item renders, and past `count` items (default five)
 * the list scrolls inside itself; lists that wrap like tags pass `rows` (lines shown) instead.
 * `list` is the styled list to render (default Box); other props (component, aria-label…) pass through.
 */
export default function CappedList( { list: List = Box, count = 5, rows = 0, children, ...props } ) {
  const ref = useScrollAfter( count, Children.count( children ), rows );
  return <List ref={ ref } data-capped { ...props }>{ children }</List>;
}
