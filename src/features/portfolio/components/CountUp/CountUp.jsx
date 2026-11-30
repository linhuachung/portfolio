'use client';

import Box from '@mui/material/Box';
import { useEffect, useRef } from 'react';

const reducedMotion = () => window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
const easeOut = progress => 1 - ( 1 - progress ) ** 3;

/**
 * A figure such as "5+" or "4" that counts up from 0 once, `delay` ms after it comes into view.
 * The server, "reduce motion" and hidden figures keep the final value, so the number is never
 * wrong or missing. Each frame writes the text directly: no React render per frame.
 */
export default function CountUp( { value, duration = 900, delay = 0 } ) {
  const ref = useRef( null );
  const match = String( value ).match( /^(\d+)(.*)$/ );
  const target = match ? Number( match[1] ) : null;
  const suffix = match ? match[2] : '';

  useEffect( () => {
    const node = ref.current;
    // Hidden at this size (display: none) or nothing to count: leave the final value.
    if ( !node || !target || reducedMotion() || !node.getClientRects().length ) {return undefined;}
    let frame = 0;
    let timer = 0;
    node.textContent = `0${suffix}`;
    const run = () => {
      const start = performance.now();
      const tick = now => {
        const progress = Math.min( 1, ( now - start ) / duration );
        node.textContent = `${Math.round( easeOut( progress ) * target )}${suffix}`;
        if ( progress < 1 ) {frame = requestAnimationFrame( tick );}
      };
      frame = requestAnimationFrame( tick );
    };
    const observer = new IntersectionObserver( ( [entry] ) => {
      if ( !entry.isIntersecting ) {return;}
      observer.disconnect();
      timer = window.setTimeout( run, delay );
    } );
    observer.observe( node );
    return () => {
      observer.disconnect();
      window.clearTimeout( timer );
      cancelAnimationFrame( frame );
      node.textContent = `${target}${suffix}`;
    };
  }, [target, suffix, duration, delay] );

  // Keyed by the value: a new figure gets a fresh element, so React never updates text this replaced.
  return <Box component="span" ref={ ref } key={ String( value ) }>{ match ? `${target}${suffix}` : value }</Box>;
}
