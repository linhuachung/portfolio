'use client';

import Typography from '@mui/material/Typography';
import { NumberItem, NumberList } from './KeyNumbers.styles';

// Absolute differences, never percentages: with a few dozen visits a month a
// percentage swings wildly and says little.
const change = ( now, before ) => {
  const difference = ( now || 0 ) - ( before || 0 );
  if ( difference === 0 ) {return { text: 'same as before', tone: 'muted' };}
  return { text: `${difference > 0 ? '+' : '−'}${Math.abs( difference )} on the period before`, tone: difference > 0 ? 'up' : 'muted' };
};

export default function KeyNumbers( { numbers = {} } ) {
  const previous = numbers.previous || {};
  const items = [
    { label: 'Visits', value: numbers.sessions || 0, ...change( numbers.sessions, previous.sessions ) },
    { label: 'Read deeply', value: numbers.readDeeply || 0, text: '3+ pages or took the CV', tone: 'muted' },
    { label: 'Took your CV', value: numbers.cvTaken || 0, ...change( numbers.cvTaken, previous.cvTaken ) },
    {
      label: 'New messages',
      value: numbers.newMessages || 0,
      text: numbers.waitingReplies ? `${numbers.waitingReplies} waiting for a reply` : 'all answered',
      tone: numbers.waitingReplies ? 'late' : 'muted'
    }
  ];

  return (
    <NumberList component="ul" aria-label="Key numbers">
      { items.map( item => (
        <NumberItem component="li" key={ item.label }>
          <Typography component="p">{ item.label }</Typography>
          <Typography component="p">{ item.value }</Typography>
          <Typography component="p" data-tone={ item.tone }>{ item.text }</Typography>
        </NumberItem>
      ) ) }
    </NumberList>
  );
}
