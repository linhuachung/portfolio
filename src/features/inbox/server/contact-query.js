// `needs-reply` is a view, not a stored status: new or opened messages that nobody answered.
const CONTACT_STATUSES = new Set( ['all', 'needs-reply', 'pending', 'read', 'replied', 'archived', 'tests'] );


/**
 * Messages the owner sent to try the form stay out of every view but "tests".
 * Older messages have no `isTest` field at all, which MongoDB does not match with `not`.
 */
export const NOT_TEST_WHERE = { OR: [{ isTest: false }, { isTest: { isSet: false } }] };

/** Messages still waiting for an answer. "Read" alone does not count as answered. */
export const NEEDS_REPLY_WHERE = {
  AND: [
    NOT_TEST_WHERE,
    // A saved reply whose email never went out does not count as an answer.
    { status: { in: ['pending', 'read'] }, replies: { none: { emailSent: true } } },
    { OR: [{ reply: null }, { reply: { isSet: false } }] }
  ]
};
const SORT_VALUES = new Set( ['newest', 'oldest'] );

/** Search text with every pattern character escaped: ( [ * . | are matched literally. */
export const escapePattern = text => String( text ).replace( /[.*+?^${}()|[\]\\]/g, character => `\\${character}` );

const toPositiveInteger = ( value, fallback ) => {
  const parsed = Number.parseInt( value, 10 );
  return Number.isInteger( parsed ) && parsed > 0 ? parsed : fallback;
};

export function parseAdminContactQuery( searchParams ) {
  const requestedStatus = searchParams.get( 'status' ) || 'all';
  const requestedSort = searchParams.get( 'sort' ) || 'newest';
  const requestedLimit = toPositiveInteger( searchParams.get( 'limit' ), 15 );

  return {
    status: CONTACT_STATUSES.has( requestedStatus ) ? requestedStatus : 'all',
    query: ( searchParams.get( 'q' ) || '' ).trim().slice( 0, 100 ),
    page: toPositiveInteger( searchParams.get( 'page' ), 1 ),
    limit: [10, 15, 20, 25].includes( requestedLimit ) ? requestedLimit : 25,
    sort: SORT_VALUES.has( requestedSort ) ? requestedSort : 'newest'
  };
}

export function buildAdminContactWhere( { status, query } ) {
  const filters = [];
  if ( status === 'needs-reply' ) {
    filters.push( NEEDS_REPLY_WHERE );
  } else if ( status === 'tests' ) {
    filters.push( { isTest: true } );
  } else {
    filters.push( NOT_TEST_WHERE );
    if ( status !== 'all' ) {filters.push( { status } );}
  }
  if ( query ) {
    // Searched as plain text (MongoDB matches `contains` as a pattern).
    const match = { contains: escapePattern( query ), mode: 'insensitive' };
    filters.push( { OR: [{ name: match }, { email: match }, { service: match }, { message: match }] } );
  }
  return filters.length ? { AND: filters } : {};
}
