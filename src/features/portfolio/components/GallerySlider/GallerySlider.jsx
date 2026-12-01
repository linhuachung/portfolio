'use client';

import ChevronLeftOutlinedIcon from '@mui/icons-material/ChevronLeftOutlined';
import ChevronRightOutlinedIcon from '@mui/icons-material/ChevronRightOutlined';
import Box from '@mui/material/Box';
import Image from 'next/image';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Counter, CounterPill, NavButton, Slide, SlideButton, SliderRoot, Track, Viewport, VisuallyHidden } from './GallerySlider.styles';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
const DEFAULT_RATIO = 16 / 10;
// In the page the image never grows past this, however much room is left.
const inlineMaxHeight = () => Math.min( 520, ( typeof window === 'undefined' ? 900 : window.innerHeight ) * .46 );

/** The largest box of `ratio` that fits `room` (and, in the page, the height cap). */
const fit = ( ratio, room, size ) => {
  const maxHeight = size === 'full' ? room.height : Math.min( room.height, inlineMaxHeight() );
  const width = Math.min( room.width, maxHeight * ratio );
  return { width: Math.floor( width ), height: Math.floor( width / ratio ) };
};

/**
 * A swipeable row of images whose frame takes the shape of the image on show: no border, no
 * empty bands. Arrows and a dots pill sit on the image; arrow keys, Home and End move too.
 * `size="inline"` sits in the page and opens the viewer on click; `size="full"` is the viewer.
 */
export default function GallerySlider( { images, label, size, startIndex = 0, onOpen, autoFocus = false } ) {
  const rootRef = useRef( null );
  const trackRef = useRef( null );
  const [index, setIndex] = useState( startIndex );
  const [room, setRoom] = useState( null );
  const [ratios, setRatios] = useState( {} );
  const count = images.length;
  const box = room ? fit( ratios[index] || DEFAULT_RATIO, room, size ) : null;

  // The room the slider may use; the frame is then sized to the current image's shape.
  useBrowserLayoutEffect( () => {
    const root = rootRef.current;
    if ( !root || typeof ResizeObserver === 'undefined' ) {return undefined;}
    const observer = new ResizeObserver( ( [entry] ) => setRoom( { width: entry.contentRect.width, height: entry.contentRect.height } ) );
    observer.observe( root );
    return () => observer.disconnect();
  }, [] );

  useBrowserLayoutEffect( () => {
    const track = trackRef.current;
    if ( track && startIndex && box ) {track.scrollTo( { left: startIndex * track.clientWidth, behavior: 'instant' } );}
    if ( autoFocus ) {track?.focus( { preventScroll: true } );}
  }, [Boolean( box )] );

  // When the frame changes width, keep the current image in place.
  const indexRef = useRef( index );
  indexRef.current = index;
  const frameWidth = box?.width;
  useEffect( () => {
    const track = trackRef.current;
    if ( track && frameWidth ) {track.scrollTo( { left: indexRef.current * track.clientWidth, behavior: 'instant' } );}
  }, [frameWidth] );

  const go = next => {
    const track = trackRef.current;
    const target = Math.max( 0, Math.min( count - 1, next ) );
    if ( !track ) {return;}
    track.scrollTo( { left: target * track.clientWidth, behavior: reducedMotion() ? 'instant' : 'smooth' } );
    setIndex( target );
    // At the first or last image the pressed arrow is disabled: keep focus in the slider.
    if ( ( target === 0 || target === count - 1 ) && document.activeElement?.closest?.( '[data-nav]' ) ) {track.focus( { preventScroll: true } );}
  };

  const onScroll = event => {
    const track = event.currentTarget;
    if ( track.clientWidth ) {setIndex( Math.round( track.scrollLeft / track.clientWidth ) );}
  };

  const onKeyDown = event => {
    const moves = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: count - 1 };
    if ( !( event.key in moves ) ) {return;}
    event.preventDefault();
    go( moves[event.key] );
  };

  return (
    <SliderRoot ref={ rootRef } role="region" aria-roledescription="carousel" aria-label={ label } data-size={ size }>
      { box && (
        <Viewport sx={ { width: box.width, height: box.height } }>
          <Track ref={ trackRef } tabIndex={ 0 } onScroll={ onScroll } onKeyDown={ onKeyDown } aria-label={ count > 1 ? `${label}. Use the arrow keys to move between images.` : label }>
            { images.map( ( image, position ) => (
              <Slide key={ `${image.src}-${position}` } role="group" aria-roledescription="slide" aria-label={ `${position + 1} of ${count}` }>
                <Box
                  component={ Image }
                  src={ image.src }
                  alt={ image.alt }
                  fill
                  sizes={ size === 'full' ? '100vw' : '(max-width: 1099px) 92vw, 720px' }
                  onLoad={ event => {
                    const { naturalWidth, naturalHeight } = event.currentTarget;
                    if ( naturalWidth && naturalHeight ) {setRatios( current => ( current[position] ? current : { ...current, [position]: naturalWidth / naturalHeight } ) );}
                  } }
                />
                { /* Only the image in the frame can be enlarged: the others sit outside it, so they carry no button to reach. */ }
                { onOpen && position === index && <SlideButton aria-label={ `Enlarge image ${position + 1} of ${count}` } onClick={ () => onOpen( position ) } /> }
              </Slide>
            ) ) }
          </Track>
          { count > 1 && (
            <>
              <NavButton data-nav="prev" aria-label="Previous image" disabled={ index === 0 } onClick={ () => go( index - 1 ) }><ChevronLeftOutlinedIcon /></NavButton>
              <NavButton data-nav="next" aria-label="Next image" disabled={ index === count - 1 } onClick={ () => go( index + 1 ) }><ChevronRightOutlinedIcon /></NavButton>
              { size !== 'full' && <CounterPill aria-hidden="true">{ `${index + 1} / ${count}` }</CounterPill> }
            </>
          ) }
        </Viewport>
      ) }
      { count > 1 && size === 'full' && <Counter aria-hidden="true">{ `${index + 1} / ${count}` }</Counter> }
      { count > 1 && <VisuallyHidden aria-live="polite">{ `Image ${index + 1} of ${count}` }</VisuallyHidden> }
    </SliderRoot>
  );
}
