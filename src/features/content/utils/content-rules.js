// What a section must mean, checked on the server on every save: the browser forms check the
// same things, but a save is only trusted here. `related` holds the other sections a section
// points at or is pointed at by (experiences ⇄ projects ⇄ services). Pure; .js imports for tests.

import { isMonthValue, parseMonthRange, parseYearRange } from './dates.js';

// Fields that hold an address: an https:// URL or a site path, never javascript: or //host.
const ADDRESS_KEYS = new Set( ['live', 'logo', 'credential', 'preview', 'src', 'linkedin', 'github'] );
const SAFE_ADDRESS = /^(https:\/\/[^\s"'<>]+|\/(?!\/)[^\s"'<>]*)$/;
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/;

function addressErrors( value, path, errors ) {
  if ( Array.isArray( value ) ) {
    value.forEach( ( item, index ) => addressErrors( item, `${path}[${index}]`, errors ) );
    return;
  }
  if ( !value || typeof value !== 'object' ) {return;}
  Object.entries( value ).forEach( ( [key, item] ) => {
    if ( ADDRESS_KEYS.has( key ) && typeof item === 'string' && item && !SAFE_ADDRESS.test( item ) ) {errors.push( `${path}.${key} must be an https:// address or a site path` );}
    else {addressErrors( item, `${path}.${key}`, errors );}
  } );
}

const label = ( item, index ) => item?.title || item?.company || item?.school || item?.group || `entry ${index + 1}`;

const RULES = {
  experiences( list, related ) {
    const errors = [];
    if ( !Array.isArray( list ) || !list.length ) {return ['Keep at least one role: the résumé is built around them.'];}
    list.forEach( ( role, index ) => {
      if ( !isMonthValue( role.start ) ) {errors.push( `${label( role, index )}: the start month is missing or wrong` );}
      if ( role.end !== null && role.end !== undefined && !isMonthValue( role.end ) ) {errors.push( `${label( role, index )}: the end month is wrong` );}
      if ( isMonthValue( role.start ) && isMonthValue( role.end ) && role.end < role.start ) {errors.push( `${label( role, index )}: it ends before it starts` );}
    } );
    if ( list.filter( role => !role.end ).length > 1 ) {errors.push( 'Only one role can be current.' );}
    if ( list.every( role => role.hidden ) ) {errors.push( 'Keep at least one role on the public site: the résumé is built around them.' );}
    const slugs = new Set( list.map( role => role.slug ) );
    ( related.projects || [] ).forEach( project => {
      if ( !slugs.has( project.experienceSlug ) ) {errors.push( `${project.title} still belongs to a role that would be removed. Move or delete it first.` );}
    } );
    return errors;
  },
  projects( list, related ) {
    const errors = [];
    if ( !Array.isArray( list ) ) {return ['Projects must be a list.'];}
    const roles = new Set( ( related.experiences || [] ).map( role => role.slug ) );
    list.forEach( ( project, index ) => {
      const name = label( project, index );
      if ( related.experiences && !roles.has( project.experienceSlug ) ) {errors.push( `${name}: choose a role that exists` );}
      if ( !['public', 'internal'].includes( project.confidentiality ) ) {errors.push( `${name}: say whether it is public or internal` );}
      if ( !parseMonthRange( project.period ) ) {errors.push( `${name}: the period could not be read` );}
    } );
    const slugs = new Set( list.map( project => project.slug ) );
    ( related.services || [] ).forEach( service => {
      if ( service.project && !slugs.has( service.project ) ) {errors.push( `Expertise › ${service.title} shows a project that would be removed. Choose another there first.` );}
    } );
    return errors;
  },
  education( list ) {
    const errors = [];
    if ( !Array.isArray( list ) ) {return ['Education must be a list.'];}
    list.forEach( ( school, index ) => {
      if ( !parseYearRange( school.dates ) ) {errors.push( `${label( school, index )}: the years could not be read` );}
    } );
    return errors;
  },
  services( list, related ) {
    const errors = [];
    if ( !Array.isArray( list ) || !list.length ) {return ['Keep at least one area of expertise.'];}
    const projects = new Set( ( related.projects || [] ).map( project => project.slug ) );
    list.forEach( ( service, index ) => {
      if ( related.projects && !projects.has( service.project ) ) {errors.push( `${label( service, index )}: choose a project that exists` );}
    } );
    return errors;
  },
  skills( list ) {
    if ( !Array.isArray( list ) || !list.length ) {return ['Keep at least one skill group.'];}
    const seen = new Map();
    const errors = [];
    list.forEach( group => ( group.items || [] ).forEach( item => {
      const key = String( item ).toLowerCase();
      if ( seen.has( key ) && seen.get( key ) !== group.group ) {errors.push( `${item} is in both ${seen.get( key )} and ${group.group}; keep it in one group` );}
      seen.set( key, group.group );
    } ) );
    return errors;
  },
  profile( profile ) {
    return profile?.email && !EMAIL.test( profile.email ) ? ['The contact email is not valid.'] : [];
  }
};

/** Errors for saving `next` as section `key`; `related` holds the sections it links to. */
export function contentRuleErrors( key, next, related = {} ) {
  const errors = [];
  addressErrors( next, key, errors );
  if ( RULES[key] ) {errors.push( ...RULES[key]( next, related ) );}
  return errors;
}

/** Which other sections a save of `key` must be checked against. */
export const RELATED_SECTIONS = { experiences: ['projects'], projects: ['experiences', 'services'], services: ['projects'] };
