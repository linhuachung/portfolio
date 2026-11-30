'use client';

// Entrance motion for the public site. Short, transform/opacity/clip only (no layout work), and
// switched off with "reduce motion" by PublicShell, which also drops the delays.
//
// The keyframes are declared once, globally, under fixed names (MotionKeyframes renders them).
// Emotion's `keyframes` helper re-inserts its rule whenever a themed style is rebuilt, and Chrome
// then replays every finished entrance animation: switching the theme re-animated the whole page.

export const EASE_OUT = 'cubic-bezier(.2, .7, .2, 1)';

/** Fades in while rising a few pixels. */
export const riseIn = 'pf-rise-in';
/** Slides down a few pixels into place (the site header). */
export const dropIn = 'pf-drop-in';
/**
 * The "live" ring around a current-role dot. Only transform and opacity change, so the browser
 * composites it on the GPU and never repaints the page for it (a box-shadow pulse repaints every frame).
 */
export const liveRing = 'pf-live-ring';
/** Pops a small mark (a logo on a timeline) into place. */
export const popIn = 'pf-pop-in';
/** Draws a horizontal bar or line from its left end. Used with `backwards`, so nothing stays clipped. */
export const revealX = 'pf-reveal-x';
/** Draws a vertical bar from its top. */
export const revealY = 'pf-reveal-y';
/** A résumé panel or section appearing (short fade and drop). */
export const panelIn = 'pf-panel-in';
/** A contact form step or the confirmation appearing. */
export const formEnter = 'pf-form-enter';
/** The dashed frame around the home photo: dashes travel along the border and change rhythm. */
export const ringDash = 'pf-ring-dash';
/** A plain fade, for decoration that should not move into place. */
export const fadeIn = 'pf-fade-in';

const settled = { opacity: 1, transform: 'none' };

/** Every keyframe above, for one constant GlobalStyles (never rebuilt, so never re-inserted). */
export const MOTION_KEYFRAMES = {
  [`@keyframes ${riseIn}`]: { from: { opacity: 0, transform: 'translateY(6px)' }, to: settled },
  [`@keyframes ${dropIn}`]: { from: { opacity: 0, transform: 'translateY(-8px)' }, to: settled },
  [`@keyframes ${liveRing}`]: { from: { opacity: .55, transform: 'scale(1)' }, to: { opacity: 0, transform: 'scale(2.6)' } },
  [`@keyframes ${popIn}`]: { from: { opacity: 0, transform: 'scale(.6)' }, to: settled },
  [`@keyframes ${revealX}`]: { from: { clipPath: 'inset(0 100% 0 0)' }, to: { clipPath: 'inset(0 0 0 0)' } },
  [`@keyframes ${revealY}`]: { from: { clipPath: 'inset(0 0 100% 0)' }, to: { clipPath: 'inset(0 0 0 0)' } },
  [`@keyframes ${panelIn}`]: { from: { opacity: 0, transform: 'translateY(-4px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
  [`@keyframes ${formEnter}`]: { from: { opacity: 0, transform: 'translateY(8px) scale(.995)' }, to: { opacity: 1, transform: 'translateY(0) scale(1)' } },
  // Dash lengths are in pathLength units (100 = the whole border); every step has four values so they blend.
  [`@keyframes ${ringDash}`]: {
    '0%': { strokeDasharray: '4 18 14 10', strokeDashoffset: 0 },
    '50%': { strokeDasharray: '16 6 26 12', strokeDashoffset: -60 },
    '100%': { strokeDasharray: '2 26 8 14', strokeDashoffset: -140 }
  },
  [`@keyframes ${fadeIn}`]: { from: { opacity: 0 }, to: { opacity: 1 } }
};

/** Direct children rise in one after another: `{ ...enterChildren( { count, step, base } ) }`. */
export const enterChildren = ( { duration = 520, ...timing } = {} ) => ( {
  '& > *': { animation: `${riseIn} ${duration}ms ${EASE_OUT} backwards` },
  ...stagger( timing )
} );

/** Items matched by `selector` (with `{n}`) rise or pop in one after another. */
export const enterItems = ( selector, { duration = 460, keyframe = riseIn, ...timing } = {} ) => ( {
  [selector.replace( ':nth-child({n})', '' )]: { animation: `${keyframe} ${duration}ms ${EASE_OUT} backwards` },
  ...stagger( { ...timing, selector } )
} );

/**
 * `animation-delay` per item: the first `count` start `step` ms apart after `base` ms.
 * `selector` has `{n}` where the position goes, e.g. '& > li:nth-child({n}) [data-bar]'.
 */
export const stagger = ( { count = 6, step = 70, base = 0, selector = '& > :nth-child({n})' } = {} ) => Object.fromEntries(
  Array.from( { length: count }, ( _, index ) => [selector.replace( '{n}', index + 1 ), { animationDelay: `${base + index * step}ms` }] )
);
