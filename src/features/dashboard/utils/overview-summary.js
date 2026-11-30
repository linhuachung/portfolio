// The sentences at the top of the overview: what needs the owner, then how the site did.

const plural = ( count, one, many ) => `${count} ${count === 1 ? one : many}`;

/** One or two short sentences about what needs attention, or a calm line when nothing does. */
export function overviewHeadline( { todos = [], numbers = {}, rangeDays = 30 } ) {
  const replies = todos.filter( todo => todo.kind === 'reply' );
  const waiting = Math.max( numbers.waitingReplies || 0, replies.length );
  const oldest = replies.reduce( ( max, todo ) => Math.max( max, todo.waitingDays || 0 ), 0 );
  const sentences = [];

  if ( waiting === 1 ) {
    sentences.push( oldest >= 1 ? `A message has waited ${plural( oldest, 'day', 'days' )} for your reply.` : 'A new message is waiting for your reply.' );
  } else if ( waiting > 1 ) {
    sentences.push( `${waiting} messages are waiting for your reply${oldest >= 1 ? `; the oldest for ${plural( oldest, 'day', 'days' )}` : ''}.` );
  }
  if ( numbers.cvTaken ) {
    sentences.push( `${plural( numbers.cvTaken, 'person', 'people' )} took your CV in the last ${rangeDays} days.` );
  }
  return sentences.length ? sentences.join( ' ' ) : 'Nothing needs you right now.';
}

/** Visits compared with the period before, plus the busiest source. */
export function overviewLede( { numbers = {}, sources = [], rangeDays = 30 } ) {
  const sessions = numbers.sessions || 0;
  const before = numbers.previous?.sessions || 0;
  const difference = sessions - before;
  const comparison = difference === 0
    ? 'the same as the period before'
    : `${Math.abs( difference )} ${difference > 0 ? 'more' : 'fewer'} than the ${rangeDays} days before`;
  const top = sources[0];
  const source = !top || !sessions ? '' : top.channel === 'Direct' ? ' Most were direct visits.' : ` Most came from ${top.channel}.`;
  return `${plural( sessions, 'visit', 'visits' )} in the last ${rangeDays} days, ${comparison}.${source}`;
}
