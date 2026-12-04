// Checks an edited content section against the shape of the stored one, so the admin
// can change words, add and remove entries, but never break what the site expects:
// no new keys, no type changes, bounded sizes.

import { galleryErrors } from './project-gallery.js';

export const CONTENT_KEYS = ['profile', 'experiences', 'projects', 'skills', 'skillsAlsoUsed', 'education', 'about', 'services'];

// Fields an entry may have even when no stored entry has them yet (the shape is learnt from
// the stored copy). The example gives the type: `hidden: true` keeps a role or project off the site.
const OPTIONAL_FIELDS = { experiences: { hidden: true }, projects: { hidden: true } };

const MAX_TEXT = 4000;
const MAX_ITEMS = 60;

const kindOf = value => ( value === null ? 'null' : Array.isArray( value ) ? 'array' : typeof value );

/** One template that allows every key and type seen across the items of an array. */
function mergeTemplates( items ) {
  const objects = items.filter( item => kindOf( item ) === 'object' );
  if ( !objects.length ) {return items[0];}
  // No prototype: a key named constructor or __proto__ is just another unknown key.
  const merged = Object.create( null );
  objects.forEach( item => Object.entries( item ).forEach( ( [key, value] ) => {
    merged[key] = merged[key] === undefined ? [value] : [...merged[key], value];
  } ) );
  return { __union: merged };
}

function check( template, value, path, errors ) {
  if ( errors.length > 20 ) {return;}
  const expected = kindOf( template );
  const actual = kindOf( value );

  // Optional values: null where the stored value was a string (or the reverse) is allowed.
  if ( actual === 'null' && ( expected === 'string' || expected === 'null' ) ) {return;}
  if ( expected === 'null' ) {
    if ( actual !== 'string' ) {errors.push( `${path} must be text or empty` );}
    else if ( value.length > MAX_TEXT ) {errors.push( `${path} is too long` );}
    return;
  }
  if ( expected !== actual ) {
    errors.push( `${path} must be ${expected === 'array' ? 'a list' : expected === 'object' ? 'a group of fields' : expected}` );
    return;
  }
  if ( actual === 'string' ) {
    if ( value.length > MAX_TEXT ) {errors.push( `${path} is too long` );}
    return;
  }
  if ( actual === 'array' ) {
    if ( value.length > MAX_ITEMS ) {errors.push( `${path} has too many entries` );}
    if ( !template.length ) {return;}
    const itemTemplate = mergeTemplates( template );
    value.forEach( ( item, index ) => checkItem( itemTemplate, item, `${path}[${index}]`, errors ) );
    return;
  }
  if ( actual === 'object' ) {checkObject( Object.fromEntries( Object.entries( template ).map( ( [key, item] ) => [key, [item]] ) ), value, path, errors );}
}

function checkItem( template, value, path, errors ) {
  if ( template && template.__union ) {
    if ( kindOf( value ) !== 'object' ) {
      errors.push( `${path} must be a group of fields` );
      return;
    }
    checkObject( template.__union, value, path, errors );
    return;
  }
  check( template, value, path, errors );
}

function checkObject( allowed, value, path, errors ) {
  Object.entries( value ).forEach( ( [key, item] ) => {
    if ( !Object.hasOwn( allowed, key ) ) {
      errors.push( `${path}.${key} is not a known field` );
      return;
    }
    // Accept the value when it matches any stored example of this field.
    const attempts = allowed[key].map( example => {
      const local = [];
      check( example, item, `${path}.${key}`, local );
      return local;
    } );
    const passing = attempts.find( local => local.length === 0 );
    if ( !passing ) {errors.push( ...attempts[0] );}
  } );
}

/**
 * Errors for `next` when it replaces `current` under `key`; an empty list means valid.
 * @returns {string[]}
 */
export function validateContentUpdate( key, next, current ) {
  if ( !CONTENT_KEYS.includes( key ) ) {return [`${key} is not a content section`];}
  if ( next === undefined ) {return ['Nothing to save'];}
  const errors = [];
  const template = OPTIONAL_FIELDS[key] && Array.isArray( current ) && current.length ? [...current, OPTIONAL_FIELDS[key]] : current;
  check( template, next, key, errors );
  if ( key === 'projects' ) {errors.push( ...galleryErrors( next ) );}
  return errors.slice( 0, 20 );
}
