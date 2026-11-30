'use client';

import { useCallback, useEffect, useRef } from 'react';

/**
 * Lists have no length limit; past `count` items, the list itself scrolls and the page stays one
 * screen. Rows differ in height (wrapped text, wrapping tags), so the cut is measured: the list
 * shows every row up to the one holding item `count`, and scrolls for the rest.
 *
 * `count` may be a function, read on every measure (short screens scroll sooner). With `rows`,
 * for lists that wrap like tags, the cut is after that many lines instead.
 * Returns a ref for the list element. While it scrolls it is focusable, so keyboard users can
 * scroll it too, and it carries `data-scroll` for styling; `data-end` once it is scrolled to the end.
 */
export default function useScrollAfter( count = 5, itemCount = 0, rows = 0 ) {
  const ref = useRef( null );

  // `data-end` drops the "more below" fade once the last item is in view.
  const markEnd = useCallback( () => {
    const node = ref.current;
    if ( !node ) {return;}
    node.toggleAttribute( 'data-end', node.scrollTop + node.clientHeight >= node.scrollHeight - 2 );
  }, [] );

  const measure = useCallback( () => {
    const node = ref.current;
    if ( !node ) {return;}
    node.style.maxHeight = '';
    const items = [...node.children];
    const limit = typeof count === 'function' ? count() : count;
    let cut = 0;
    if ( rows ) {
      // Distinct line tops, in order; the view stops where line `rows + 1` starts.
      const tops = [];
      items.forEach( item => { if ( !tops.some( top => Math.abs( top - item.offsetTop ) < 2 ) ) {tops.push( item.offsetTop );} } );
      if ( tops.length > rows ) {cut = tops[rows];}
    } else if ( items.length > limit ) {
      const last = items[limit - 1];
      const lastBottom = last.offsetTop + last.offsetHeight;
      // The first item that starts below the row of item `count` is where the view stops.
      const next = items.slice( limit ).find( item => item.offsetTop >= lastBottom - 1 );
      if ( next ) {cut = next.offsetTop;}
    }
    if ( cut > 0 ) {
      node.style.maxHeight = `${cut}px`;
      node.dataset.scroll = 'true';
      node.tabIndex = 0;
      markEnd();
    } else {
      delete node.dataset.scroll;
      node.removeAttribute( 'tabindex' );
    }
  }, [count, rows, markEnd] );

  useEffect( () => {
    const node = ref.current;
    if ( !node ) {return undefined;}
    measure();
    // Fonts loading, a resize or a theme change can move rows: measure again.
    const observer = new ResizeObserver( () => measure() );
    observer.observe( node );
    window.addEventListener( 'resize', measure );
    node.addEventListener( 'scroll', markEnd, { passive: true } );
    return () => {
      observer.disconnect();
      window.removeEventListener( 'resize', measure );
      node.removeEventListener( 'scroll', markEnd );
    };
  }, [measure, markEnd, itemCount] );

  return ref;
}
