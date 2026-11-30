// Project images: `media.images` holds up to five `{ src, alt }`, the first one is the cover.
// Older content stored a single `media.src` / `media.alt`; it is read as a one-image gallery,
// and the first save writes the new shape.

export const MAX_PROJECT_IMAGES = 5;
const MAX_ALT = 300;
const SAFE_SRC = /^(https:\/\/|\/(?!\/))[^\s"'<>]+$/;

/** The project with `media.images` in place of a single `media.src`. */
export function normalizeProject( project ) {
  if ( !project || typeof project !== 'object' ) {return project;}
  const { src, alt, images, ...rest } = project.media || {};
  const gallery = Array.isArray( images ) ? images : src ? [{ src, alt: alt || project.title || '' }] : [];
  return { ...project, media: { images: gallery, ...rest } };
}

/** Content with every project normalized; other sections are returned as they are. */
export function normalizeContent( content ) {
  if ( !Array.isArray( content?.projects ) ) {return content;}
  return { ...content, projects: content.projects.map( normalizeProject ) };
}

export const projectImages = project => normalizeProject( project )?.media?.images || [];

/** Gallery rules the generic shape check cannot express: count, a safe source and alt text. */
export function galleryErrors( projects ) {
  if ( !Array.isArray( projects ) ) {return [];}
  const errors = [];
  projects.forEach( ( project, index ) => {
    const images = project?.media?.images;
    const where = `projects[${index}].media.images`;
    if ( images === undefined ) {return;}
    if ( !Array.isArray( images ) ) {
      errors.push( `${where} must be a list` );
      return;
    }
    if ( images.length > MAX_PROJECT_IMAGES ) {errors.push( `${project.title || where}: at most ${MAX_PROJECT_IMAGES} images` );}
    images.forEach( ( image, position ) => {
      const label = `${project.title || where}, image ${position + 1}`;
      if ( !image || typeof image !== 'object' ) {
        errors.push( `${label} is not an image` );
        return;
      }
      const extra = Object.keys( image ).filter( key => key !== 'src' && key !== 'alt' );
      if ( extra.length ) {errors.push( `${label}: unknown field ${extra.join( ', ' )}` );}
      if ( typeof image.src !== 'string' || !SAFE_SRC.test( image.src ) ) {errors.push( `${label} needs an https:// or /path image` );}
      if ( typeof image.alt !== 'string' || !image.alt.trim() ) {errors.push( `${label} needs a description (alt text)` );}
      else if ( image.alt.length > MAX_ALT ) {errors.push( `${label}: the description is too long` );}
    } );
  } );
  return errors;
}
