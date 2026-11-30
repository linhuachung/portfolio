'use client';

import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Section, SectionLabel } from '../../styles/ContactDetail.styles';
import { Bubble, BubbleActions, BubbleBody, BubbleHead, Initials, StatusPill, Thread } from './ConversationThread.styles';

const when = new Intl.DateTimeFormat( 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' } );
const initialsOf = name => name.split( /\s+/ ).filter( Boolean ).slice( 0, 2 ).map( part => part[0].toUpperCase() ).join( '' ) || '?';

/**
 * The exchange as an email thread, oldest first. Each reply says at the top whether it
 * was emailed, so the answer is visible without scrolling; once there are replies, the
 * original message folds to a few lines.
 */
export default function ConversationThread( { contact, replies = [], disabled, onEdit, onDelete } ) {
  const name = contact.name || `${contact.firstname || ''} ${contact.lastname || ''}`.trim() || 'Them';
  const ordered = [...replies].sort( ( a, b ) => new Date( a.createdAt ) - new Date( b.createdAt ) );
  const [expanded, setExpanded] = useState( false );
  const folded = ordered.length > 0 && !expanded;

  return (
    <Section component="section" aria-label="Conversation">
      <SectionLabel component="h3">
        Conversation
        <Typography component="span">{ `${1 + ordered.length} ${ordered.length ? 'emails' : 'email'}` }</Typography>
      </SectionLabel>
      <Thread component="ol">
        <Bubble component="li" data-side="them">
          <BubbleHead>
            <Initials aria-hidden="true">{ initialsOf( name ) }</Initials>
            <Typography component="p">
              <Box component="strong">{ name }</Box>
              { ' wrote to you · ' }
              { when.format( new Date( contact.createdAt ) ) }
            </Typography>
          </BubbleHead>
          <BubbleBody component="p" data-folded={ folded || undefined }>{ contact.message }</BubbleBody>
          { ordered.length > 0 && (
            <Button size="small" color="inherit" onClick={ () => setExpanded( value => !value ) } sx={ { justifySelf: 'start', px: 0 } }>
              { expanded ? 'Show less' : 'Show full message' }
            </Button>
          ) }
        </Bubble>

        { ordered.map( reply => {
          const sentAt = reply.sentAt || reply.updatedAt || reply.createdAt;
          return (
            <Bubble component="li" data-side="you" data-sent={ reply.emailSent || undefined } key={ reply.id }>
              <BubbleHead>
                <Initials aria-hidden="true" data-you>You</Initials>
                <Typography component="p"><Box component="strong">Your reply</Box></Typography>
              </BubbleHead>
              <StatusPill data-state={ reply.emailSent ? 'sent' : 'unsent' }>
                { reply.emailSent ? <CheckCircleOutlineOutlinedIcon aria-hidden="true" /> : <ErrorOutlineOutlinedIcon aria-hidden="true" /> }
                <Typography component="span">
                  { reply.emailSent ? `Emailed to ${contact.email} · ${when.format( new Date( sentAt ) )}` : 'Not emailed. Saved here only.' }
                  { reply.emailSent && reply.openedAt && ` · opened ${when.format( new Date( reply.openedAt ) )} (approx.)` }
                </Typography>
              </StatusPill>
              <BubbleBody component="p">{ reply.message }</BubbleBody>
              <BubbleActions>
                { reply.emailSent && <Button size="small" color="inherit" onClick={ () => onEdit( reply ) } disabled={ disabled }>Edit and resend</Button> }
                <Button size="small" color="error" onClick={ () => onDelete( reply.id ) } disabled={ disabled }>Delete</Button>
              </BubbleActions>
            </Bubble>
          );
        } ) }
      </Thread>
    </Section>
  );
}
