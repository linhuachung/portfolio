// Flags what an AI draft says that the owner never gave it: numbers, names, technologies and
// claims of leadership or results. The same check runs on the server (on every draft) and in the
// browser. Sources are the owner's notes (any language) and the fields of the form being edited.
// No imports beyond the catalog; .js extensions so node tests can load it.

import { findTechnology } from '../../catalogs/technologies.js';

// Verbs that claim responsibility or results, by family: any form in the notes covers the others
// ("lead" in the notes allows "led"). Fine when the notes say so, risky when invented.
const CLAIM_FAMILIES = [
  ['led', 'lead', 'leads', 'leading'], ['managed', 'manage', 'manages', 'managing'], ['owned', 'own', 'owns', 'owning'],
  ['headed', 'head', 'heads'], ['spearheaded', 'spearhead'], ['architected', 'architect'], ['mentored', 'mentor', 'mentoring'],
  ['directed', 'direct', 'directing'], ['supervised', 'supervise', 'supervising'], ['launched', 'launch', 'launching'],
  ['increased', 'increase', 'increasing'], ['reduced', 'reduce', 'reducing'], ['grew', 'grow', 'grown', 'growing'],
  ['boosted', 'boost'], ['saved', 'save', 'saving'], ['doubled', 'double'], ['tripled', 'triple'], ['cut', 'cuts', 'cutting'],
  ['improved', 'improve', 'improving'], ['delivered', 'deliver', 'delivering'], ['optimized', 'optimised', 'optimize', 'optimise', 'optimizing'],
  ['shipped', 'ship', 'shipping'], ['accelerated', 'accelerate'], ['eliminated', 'eliminate']
];
// Amounts written as words count as numbers.
const NUMBER_WORDS = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'twenty', 'fifty', 'dozen', 'dozens', 'hundred', 'hundreds', 'thousand', 'thousands', 'million', 'millions', 'billion', 'twice', 'thrice', 'half'];
const wordPattern = text => new RegExp( `\\b${text}\\b`, 'i' );
// Capitalised words that are never a fact about the work.
const ORDINARY = new Set( ['I', 'A', 'An', 'The', 'This', 'That', 'It', 'We', 'My', 'Our', 'Its', 'In', 'On', 'For', 'With', 'And', 'Or', 'To', 'Of', 'As', 'By', 'At', 'From', 'English', 'UI', 'UX', 'API', 'APIs'] );

/** Lower case without accents (Vietnamese notes compare with English words), single-spaced. */
export const foldText = text => String( text || '' )
  .normalize( 'NFKD' ).replace( /[̀-ͯ]/g, '' ).replace( /[đĐ]/g, 'd' )
  .toLowerCase().replace( /\s+/g, ' ' );

const digitsOf = token => token.replace( /[^\d]/g, '' );

/**
 * What `text` says that `sources` (strings) do not: [{ token, reason }], each token once.
 * An empty list means every number, name, technology and claim in the text came from the sources.
 */
export function truthFlags( text, sources = [] ) {
  const draft = String( text || '' );
  const source = foldText( sources.filter( Boolean ).join( ' \n ' ) );
  const sourceDigits = ( source.match( /\d[\d.,]*/g ) || [] ).map( digitsOf );
  const sourceTech = new Set( sources.join( ' ' ).split( /[,\s/()]+/ ).map( word => findTechnology( word )?.name ).filter( Boolean ) );
  const flags = new Map();
  const flag = ( token, reason ) => {
    if ( !flags.has( token.toLowerCase() ) ) {flags.set( token.toLowerCase(), { token, reason } );}
  };

  // Numbers, percentages and money: the digits must appear in the sources.
  ( draft.match( /[$€£₫]\s?\d[\d.,]*(?:k|m|bn)?\b|\d[\d.,]*\s?(%|percent|k\b|x\b|\+)?/gi ) || [] ).forEach( raw => {
    const token = raw.trim().replace( /[.,]+$/, '' );
    if ( digitsOf( token ) && !sourceDigits.includes( digitsOf( token ) ) ) {flag( token, 'This number is not in your notes.' );}
  } );
  NUMBER_WORDS.forEach( amount => {
    const found = wordPattern( amount ).exec( draft );
    if ( found && !wordPattern( amount ).test( source ) ) {flag( found[0], 'This amount is not in your notes.' );}
  } );

  // Claims of leading, owning or improving something.
  CLAIM_FAMILIES.forEach( family => {
    const found = family.map( verb => wordPattern( verb ).exec( draft ) ).find( Boolean );
    if ( found && !family.some( verb => wordPattern( verb ).test( source ) ) ) {flag( found[0], 'A claim your notes do not make.' );}
  } );

  // Capitalised names and technologies (the first word of a sentence only when it is a technology
  // or an acronym, since sentences start with a capital anyway).
  const pattern = /(^|[.!?]\s+|\s|\()([A-Z][A-Za-z0-9.+#-]*[A-Za-z0-9+#]|[A-Z])/g;
  let match;
  while ( ( match = pattern.exec( draft ) ) ) {
    const token = match[2];
    const sentenceStart = match[1] === '' || /[.!?]/.test( match[1] );
    const technology = findTechnology( token );
    const acronym = /^[A-Z]{2,}$/.test( token );
    if ( ORDINARY.has( token ) || ( sentenceStart && !technology && !acronym ) ) {continue;}
    if ( technology ) {
      if ( !sourceTech.has( technology.name ) && !source.includes( foldText( token ) ) ) {flag( token, 'A technology not in your notes or stack.' );}
    } else if ( !source.includes( foldText( token ) ) ) {
      flag( token, 'A name your notes do not mention.' );
    }
  }
  return [...flags.values()];
}
