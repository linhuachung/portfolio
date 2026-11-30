'use client';

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { THEME_COOKIE, isThemeName } from '@/shared/constants/theme';
import { ThemeContext } from './ThemeContext';

// The server reads this cookie to render the saved theme from the first byte (no light flash on reload).
const rememberTheme = name => {
  try {
    localStorage.setItem( 'theme', name );
  } catch {
    // Storage blocked: the cookie still carries the choice.
  }
  document.cookie = `${THEME_COOKIE}=${name}; path=/; max-age=31536000; samesite=lax`;
};

const applyToDocument = name => {
  document.documentElement.classList.toggle( 'dark', name === 'dark' );
  document.documentElement.style.colorScheme = name;
};

/**
 * Admin and the public site share one look and one saved preference; light by default.
 * `initialTheme` is what the server rendered with (from the cookie), so the first paint matches.
 */
export default function ThemeProvider( { children, initialTheme = 'light' } ) {
  const [theme, setTheme] = useState( initialTheme );

  useEffect( () => {
    // A choice saved before the cookie existed lives only in localStorage: adopt it once and
    // write the cookie, so every later reload renders it on the server.
    let stored = null;
    try {
      stored = localStorage.getItem( 'theme' );
    } catch {
      stored = null;
    }
    const saved = isThemeName( stored ) ? stored : initialTheme;
    if ( saved !== initialTheme ) {setTheme( saved );}
    applyToDocument( saved );
    rememberTheme( saved );
  }, [initialTheme] );

  // The new theme spreads as a circle from the button that was pressed (View Transitions: the
  // browser snapshots both states and the GPU runs the reveal). Without support, or with
  // "reduce motion", it switches at once.
  const toggleTheme = event => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const commit = () => {
      flushSync( () => setTheme( next ) );
      applyToDocument( next );
      rememberTheme( next );
    };
    if ( !document.startViewTransition || window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) {
      commit();
      return;
    }
    // A keyboard press has no pointer position: start from the centre of the button instead.
    const box = event?.currentTarget?.getBoundingClientRect?.();
    const x = event?.clientX || ( box ? box.left + box.width / 2 : window.innerWidth - 48 );
    const y = event?.clientY || ( box ? box.top + box.height / 2 : 32 );
    const radius = Math.hypot( Math.max( x, window.innerWidth - x ), Math.max( y, window.innerHeight - y ) );
    const transition = document.startViewTransition( commit );
    transition.ready.then( () => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 520, easing: 'cubic-bezier(.2, .7, .2, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    } ).catch( () => {} );
  };

  return (
    <ThemeContext.Provider value={ { theme, toggleTheme, mounted: true } }>
      { children }
    </ThemeContext.Provider>
  );
}
