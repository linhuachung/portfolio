'use client';

import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import PhotoLibraryOutlinedIcon from '@mui/icons-material/PhotoLibraryOutlined';
import { useCallback, useRef, useState } from 'react';
import GallerySlider from '../../components/GallerySlider';
import { CloseButton, GalleryArea, ImagesButton, Lightbox } from './useProjectGallery.styles';

// Below this the inline slider would be a sliver; the "N images" button opens the viewer instead.
const MIN_SLIDER = { height: 160, width: 220 };

/**
 * The project's images: `area` fills the space left under the summary with a slider when
 * that space is big enough, otherwise `trigger` (beside the title) opens the viewer. Both
 * open `viewer`, the images alone on a dark screen. Render all three; each hides itself when unused.
 */
export default function useProjectGallery( { images = [], title } ) {
  const [roomy, setRoomy] = useState( false );
  const [viewing, setViewing] = useState( null );
  const count = images.length;

  // A callback ref: the area mounts whenever the Projects panel opens, not only on first render.
  const observer = useRef( null );
  const areaRef = useCallback( node => {
    observer.current?.disconnect();
    observer.current = null;
    if ( !node || typeof ResizeObserver === 'undefined' ) {return;}
    observer.current = new ResizeObserver( ( [entry] ) => {
      const { width, height } = entry.contentRect;
      setRoomy( height >= MIN_SLIDER.height && width >= MIN_SLIDER.width );
    } );
    observer.current.observe( node );
  }, [] );

  if ( !count ) {return { trigger: null, area: null, viewer: null };}
  const label = `${title} images`;

  const trigger = !roomy && (
    <ImagesButton startIcon={ <PhotoLibraryOutlinedIcon /> } onClick={ () => setViewing( 0 ) } aria-haspopup="dialog">
      { `${count} ${count === 1 ? 'image' : 'images'}` }
    </ImagesButton>
  );

  const area = (
    <GalleryArea ref={ areaRef }>
      { roomy && <GallerySlider key={ label } images={ images } label={ label } size="inline" onOpen={ setViewing } /> }
    </GalleryArea>
  );

  const viewer = (
    <Lightbox open={ viewing !== null } onClose={ () => setViewing( null ) } slotProps={ { paper: { 'aria-label': title } } }>
      <CloseButton aria-label="Close images" onClick={ () => setViewing( null ) }><CloseOutlinedIcon /></CloseButton>
      { viewing !== null && <GallerySlider images={ images } label={ label } size="full" startIndex={ viewing } autoFocus /> }
    </Lightbox>
  );

  return { trigger, area, viewer };
}
