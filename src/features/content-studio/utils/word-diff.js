// Word-level difference between two texts, for showing what a polish changed.

/** [{ type: 'same' | 'removed' | 'added', text }] turning `before` into `after`. */
export function wordDiff( before, after ) {
  const a = String( before || '' ).split( /\s+/ ).filter( Boolean );
  const b = String( after || '' ).split( /\s+/ ).filter( Boolean );
  // Longest common subsequence table, from the end.
  const table = Array.from( { length: a.length + 1 }, () => new Array( b.length + 1 ).fill( 0 ) );
  for ( let i = a.length - 1; i >= 0; i-- ) {
    for ( let j = b.length - 1; j >= 0; j-- ) {
      table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max( table[i + 1][j], table[i][j + 1] );
    }
  }
  const parts = [];
  const push = ( type, text ) => {
    const last = parts[parts.length - 1];
    if ( last && last.type === type ) {last.text += ` ${text}`;}
    else {parts.push( { type, text } );}
  };
  let i = 0;
  let j = 0;
  while ( i < a.length && j < b.length ) {
    if ( a[i] === b[j] ) {
      push( 'same', a[i] ); i++; j++;
    } else if ( table[i + 1][j] >= table[i][j + 1] ) {
      push( 'removed', a[i] ); i++;
    } else {
      push( 'added', b[j] ); j++;
    }
  }
  while ( i < a.length ) {push( 'removed', a[i++] );}
  while ( j < b.length ) {push( 'added', b[j++] );}
  return parts;
}
