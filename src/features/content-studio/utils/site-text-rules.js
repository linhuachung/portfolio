// What the Site text forms write and check. Same contract as record-rules.js: `prepare*` returns
// the stored value (an unchanged section comes back identical), `*Errors` returns
// { field: message }. Imports carry .js so node tests can load the file.

import { FACT_LABELS } from '../../catalogs/places-and-kinds.js';
import { cleanTechnologies, uniqueSlug } from './record-rules.js';

const clean = text => String( text ?? '' ).trim().replace( /\s+/g, ' ' );
const cleanList = list => ( Array.isArray( list ) ? list : [] ).map( clean ).filter( Boolean );
const unique = list => list.filter( ( item, index ) => list.findIndex( other => other.toLowerCase() === item.toLowerCase() ) === index );

export const LINK_PREFIXES = { linkedin: 'https://www.linkedin.com/in/', github: 'https://github.com/' };
export const TEXT_LIMITS = { headline: 160, introduction: 180, summary: 600 };
// Skill groups, skills, "Also used" and capabilities have no count limit: long lists scroll on the site.

/** The handle part of a profile link ("lin-hua-chung" from the full LinkedIn address). */
export const handleOf = ( url, prefix ) => String( url || '' ).replace( /^https?:\/\/(www\.)?/, 'https://www.' ).replace( prefix.replace( 'https://', 'https://www.' ), '' ).replace( prefix, '' ).replace( /\/$/, '' );

/** A full profile link from a handle or a pasted address. */
export const linkFrom = ( text, prefix ) => {
  const value = clean( text ).replace( /\s/g, '' );
  if ( !value ) {return '';}
  if ( /^https?:\/\//.test( value ) ) {return value;}
  return `${prefix}${value.replace( /^@/, '' ).replace( /\/$/, '' )}`;
};

/* ---------- profile ---------- */

export const prepareProfile = draft => ( {
  ...draft,
  name: clean( draft.name ),
  role: clean( draft.role ),
  headline: clean( draft.headline ),
  introduction: clean( draft.introduction ),
  email: clean( draft.email ).toLowerCase(),
  location: clean( draft.location ),
  linkedin: linkFrom( draft.linkedin, LINK_PREFIXES.linkedin ),
  github: linkFrom( draft.github, LINK_PREFIXES.github )
} );

export function profileErrors( draft ) {
  const errors = {};
  if ( !clean( draft.name ) ) {errors.name = 'Enter your name.';}
  if ( !clean( draft.role ) ) {errors.role = 'Enter the title shown under your name.';}
  if ( !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test( clean( draft.email ) ) ) {errors.email = 'Enter an email address people can write to.';}
  if ( !clean( draft.location ) ) {errors.location = 'Choose where you are based.';}
  if ( !/^https:\/\/(www\.)?linkedin\.com\//.test( linkFrom( draft.linkedin, LINK_PREFIXES.linkedin ) ) ) {errors.linkedin = 'Enter your LinkedIn handle.';}
  if ( !/^https:\/\/github\.com\/[^/]+/.test( linkFrom( draft.github, LINK_PREFIXES.github ) ) ) {errors.github = 'Enter your GitHub username.';}
  if ( clean( draft.headline ).length > TEXT_LIMITS.headline ) {errors.headline = `Keep it to ${TEXT_LIMITS.headline} characters; search results cut the rest.`;}
  if ( !clean( draft.introduction ) ) {errors.introduction = 'Write the sentence under the home page title.';}
  else if ( clean( draft.introduction ).length > TEXT_LIMITS.introduction ) {errors.introduction = `Keep it to ${TEXT_LIMITS.introduction} characters so the home page fits one screen.`;}
  return errors;
}

/* ---------- about ---------- */

export const prepareAbout = draft => ( {
  ...draft,
  summary: clean( draft.summary ),
  domains: unique( cleanList( draft.domains ) ),
  facts: ( draft.facts || [] ).map( ( [label, value] ) => [clean( label ), clean( value )] ).filter( ( [label, value] ) => label && value )
} );

export function aboutErrors( draft ) {
  const errors = {};
  if ( !clean( draft.summary ) ) {errors.summary = 'Write a short profile.';}
  if ( !cleanList( draft.domains ).length ) {errors.domains = 'Pick at least one domain.';}
  const labels = ( draft.facts || [] ).map( ( [label] ) => label ).filter( Boolean );
  if ( labels.some( label => !FACT_LABELS.includes( label ) ) ) {errors.facts = 'Choose each fact from the list.';}
  else if ( new Set( labels ).size !== labels.length ) {errors.facts = 'Each fact can appear once.';}
  else if ( ( draft.facts || [] ).some( ( [label, value] ) => label && !clean( value ) ) ) {errors.facts = 'Fill in every fact you added.';}
  return errors;
}

/** Industries the projects already cover, as About › domains suggestions. */
export const industriesFromProjects = ( projects = [] ) => {
  const text = projects.map( item => `${item.domain} ${item.summary}` ).join( ' ' ).toLowerCase();
  const found = [];
  if ( /bank|payment|lending|finance/.test( text ) ) {found.push( 'Banking' );}
  if ( /commerce|storefront|grocery|retail|marketplace/.test( text ) ) {found.push( 'Commerce' );}
  if ( /operations|internal|waste|drone|fleet|warehouse/.test( text ) ) {found.push( 'Internal Operations' );}
  if ( /insurance/.test( text ) ) {found.push( 'Insurance' );}
  if ( /health|medical|clinic/.test( text ) ) {found.push( 'Healthcare' );}
  return found;
};

/* ---------- services ---------- */

export const prepareServices = list => {
  const taken = [];
  return ( list || [] ).map( ( service, index ) => {
    const slug = service.slug || uniqueSlug( service.title, [...( list || [] ).map( item => item.slug ).filter( Boolean ), ...taken] );
    taken.push( slug );
    return {
      ...service,
      slug,
      number: String( index + 1 ).padStart( 2, '0' ),
      title: clean( service.title ),
      description: clean( service.description ),
      capabilities: cleanList( service.capabilities ),
      project: service.project
    };
  } );
};

export function servicesErrors( list, projects = [] ) {
  const errors = {};
  if ( !( list || [] ).length ) {errors.services = 'Keep at least one area of expertise.';}
  ( list || [] ).forEach( ( service, index ) => {
    const problems = [];
    if ( !clean( service.title ) ) {problems.push( 'a title' );}
    if ( !clean( service.description ) ) {problems.push( 'a description' );}
    if ( !cleanList( service.capabilities ).length ) {problems.push( 'at least one capability' );}
    if ( !projects.some( project => project.slug === service.project ) ) {problems.push( 'a project as evidence' );}
    if ( problems.length ) {errors[`service-${index}`] = `Needs ${problems.join( ', ' )}.`;}
  } );
  return errors;
}

export const blankService = () => ( { slug: '', number: '', title: '', description: '', capabilities: [''], project: '' } );

/* ---------- skills ---------- */

export const prepareSkills = list => ( list || [] ).map( group => ( {
  ...group,
  group: clean( group.group ),
  items: cleanTechnologies( group.items )
} ) );

export function skillsErrors( list ) {
  const errors = {};
  const names = ( list || [] ).map( group => clean( group.group ).toLowerCase() );
  ( list || [] ).forEach( ( group, index ) => {
    if ( !clean( group.group ) ) {errors[`group-${index}`] = 'Name the group.';}
    else if ( names.indexOf( clean( group.group ).toLowerCase() ) !== index ) {errors[`group-${index}`] = 'Another group has this name.';}
    else if ( !cleanTechnologies( group.items ).length ) {errors[`group-${index}`] = 'Pick at least one skill.';}
  } );
  if ( !( list || [] ).length ) {errors.skills = 'Keep at least one group.';}
  const owner = new Map();
  ( list || [] ).forEach( ( group, index ) => cleanTechnologies( group.items ).forEach( item => {
    const key = item.toLowerCase();
    if ( owner.has( key ) && owner.get( key ) !== index ) {errors[`group-${index}`] = `${item} is already in ${list[owner.get( key )].group}. Keep it in one group.`;}
    else {owner.set( key, index );}
  } ) );
  return errors;
}

/** Skills that no role stack or project lists: a claim the résumé does not back up. */
export const unbackedSkills = ( items, experiences = [], projects = [] ) => {
  const used = cleanTechnologies( [...experiences.flatMap( item => item.stack || [] ), ...projects.flatMap( item => item.technologies || [] )], 500 ).map( name => name.toLowerCase() );
  return cleanTechnologies( items, 500 ).filter( name => !used.includes( name.toLowerCase() ) );
};

export const prepareAlsoUsed = list => cleanTechnologies( list );
