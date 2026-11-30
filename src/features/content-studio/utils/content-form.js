// Helpers for editing content whose shape comes from the stored data itself.

const LONG_FIELDS = new Set( ['summary', 'description', 'headline', 'introduction', 'detail'] );

export const kindOf = value => ( value === null || value === undefined ? 'empty' : Array.isArray( value ) ? 'array' : typeof value );

/** "experienceSlug" → "Experience slug". */
export const labelFor = key => {
  const words = String( key ).replace( /([a-z])([A-Z])/g, '$1 $2' ).toLowerCase();
  return words.charAt( 0 ).toUpperCase() + words.slice( 1 );
};

export const isLongText = ( key, value ) => LONG_FIELDS.has( key ) || ( typeof value === 'string' && value.length > 90 );

/** Every key seen across the items of a list, in first-seen order, with an example value. */
export function unionOf( items = [] ) {
  const union = {};
  items.forEach( item => {
    if ( kindOf( item ) !== 'object' ) {return;}
    Object.entries( item ).forEach( ( [key, value] ) => {
      if ( !( key in union ) || kindOf( union[key] ) === 'empty' ) {union[key] = value;}
    } );
  } );
  return union;
}

/** An empty value with the same shape as `example`. */
export function blankFrom( example ) {
  switch ( kindOf( example ) ) {
    case 'string': return '';
    case 'number': return 0;
    case 'boolean': return false;
    case 'array': return [];
    case 'object': return Object.fromEntries( Object.entries( example ).map( ( [key, value] ) => [key, blankFrom( value )] ) );
    default: return null;
  }
}

/** Drops optional fields left empty, so a blank form field does not add a key. */
export function pruneEmpty( value, original ) {
  if ( kindOf( value ) === 'array' ) {return value.map( ( item, index ) => pruneEmpty( item, original?.[index] ) );}
  if ( kindOf( value ) !== 'object' ) {return value;}
  return Object.fromEntries( Object.entries( value )
    .filter( ( [key, item] ) => !( item === '' && ( !original || !( key in original ) ) ) )
    .map( ( [key, item] ) => [key, pruneEmpty( item, original?.[key] )] ) );
}

/** Lines ⇄ list of strings, one entry per line. */
export const linesToList = text => text.split( '\n' ).map( line => line.trim() ).filter( Boolean );

/** Lines ⇄ list of pairs ("Label | value"). */
export const pairsToText = pairs => pairs.map( pair => pair.join( ' | ' ) ).join( '\n' );
export const textToPairs = text => linesToList( text ).map( line => {
  const [label, ...rest] = line.split( '|' );
  return [label.trim(), rest.join( '|' ).trim()];
} );
