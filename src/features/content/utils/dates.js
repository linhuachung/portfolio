// The date strings stored in content, and the values pickers work with. Stored formats:
// experiences start/end "YYYY-MM" (end null while current), experiences dates and project
// period "Mon YYYY–Mon YYYY" or "Mon YYYY–Present", education dates "YYYY–YYYY" or "YYYY–Present".
// Parsers accept an en dash, an em dash or a hyphen, and return null for text they cannot read.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DASH = /\s*[–—-]\s*/;
export const PRESENT = 'Present';

export const isMonthValue = value => typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test( value );

/** "2021-09" → "Sep 2021". */
export const monthLabel = value => ( isMonthValue( value ) ? `${MONTHS[Number( value.slice( 5 ) ) - 1]} ${value.slice( 0, 4 )}` : '' );

/** "Sep 2021" → "2021-09"; null when unreadable. */
export const parseMonthLabel = text => {
  const match = /^([A-Za-z]{3})[a-z]*\.?\s+(\d{4})$/.exec( String( text || '' ).trim() );
  if ( !match ) {return null;}
  const month = MONTHS.findIndex( name => name.toLowerCase() === match[1].toLowerCase() );
  return month < 0 ? null : `${match[2]}-${String( month + 1 ).padStart( 2, '0' )}`;
};

/** ("2021-09", "2022-01") → "Sep 2021–Jan 2022"; a null end reads "Present". */
export const monthRange = ( start, end ) => `${monthLabel( start )}–${end ? monthLabel( end ) : PRESENT}`;

/** "Mar 2024–Mar 2025" → { start: "2024-03", end: "2025-03" }; "–Present" gives end null. */
export const parseMonthRange = text => {
  const parts = String( text || '' ).split( DASH );
  if ( parts.length !== 2 ) {return null;}
  const start = parseMonthLabel( parts[0] );
  const current = /^present$/i.test( parts[1].trim() );
  const end = current ? null : parseMonthLabel( parts[1] );
  return start && ( current || end ) ? { start, end } : null;
};

/** (2016, 2022) → "2016–2022"; a null end reads "Present". */
export const yearRangeText = ( start, end ) => `${start}–${end ?? PRESENT}`;

/** "2016–2022" → { start: 2016, end: 2022 }; "2020–Present" gives end null. */
export const parseYearRange = text => {
  const parts = String( text || '' ).split( DASH );
  if ( parts.length !== 2 || !/^\d{4}$/.test( parts[0].trim() ) ) {return null;}
  const current = /^present$/i.test( parts[1].trim() );
  if ( !current && !/^\d{4}$/.test( parts[1].trim() ) ) {return null;}
  return { start: Number( parts[0] ), end: current ? null : Number( parts[1] ) };
};

/** Later of two "YYYY-MM" values compares as a string. */
export const monthAfterOrSame = ( later, earlier ) => !later || !earlier || later >= earlier;

/** The month before "YYYY-MM". */
export const previousMonth = value => {
  const [year, month] = value.split( '-' ).map( Number );
  return month === 1 ? `${year - 1}-12` : `${year}-${String( month - 1 ).padStart( 2, '0' )}`;
};
