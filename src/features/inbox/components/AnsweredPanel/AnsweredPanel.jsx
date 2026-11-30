'use client';

import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { inkButtonSx } from '../../styles/ContactDetail.styles';
import { AnsweredRoot } from './AnsweredPanel.styles';

const when = new Intl.DateTimeFormat( 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' } );

/**
 * What the right column says when there is nothing to write yet: the last reply was
 * emailed ("Reply sent"), or it was saved but the email did not go out ("Not emailed").
 */
export default function AnsweredPanel( { contact, reply, onFollowUp, onSendSaved } ) {
  const first = ( contact.firstname || contact.name || 'they' ).trim().split( /\s+/ )[0];

  if ( !reply.emailSent ) {
    return (
      <AnsweredRoot component="section" aria-labelledby="reply-state-title" data-state="unsent" role="alert">
        <Box>
          <ErrorOutlineOutlinedIcon aria-hidden="true" />
          <Typography component="h3" id="reply-state-title">Your reply was not emailed</Typography>
        </Box>
        <Typography component="p">
          It is saved here only.
          { ' ' }
          <Box component="strong">{ contact.email }</Box>
          { ' has not received it.' }
        </Typography>
        <Box sx={ { display: 'flex', gap: 1, flexWrap: 'wrap' } }>
          <Button variant="contained" onClick={ onSendSaved } sx={ inkButtonSx }>Send it now</Button>
          <Button color="inherit" onClick={ onFollowUp }>Write a new reply instead</Button>
        </Box>
      </AnsweredRoot>
    );
  }

  return (
    <AnsweredRoot component="section" aria-labelledby="reply-state-title" data-state="sent">
      <Box>
        <CheckCircleOutlineOutlinedIcon aria-hidden="true" />
        <Typography component="h3" id="reply-state-title">Reply sent</Typography>
      </Box>
      <Typography component="p">
        We emailed your reply to
        { ' ' }
        <Box component="strong">{ contact.email }</Box>
        { ' on ' }
        { when.format( new Date( reply.sentAt || reply.updatedAt || reply.createdAt ) ) }
        .
      </Typography>
      <Typography component="p" data-note>
        { `When ${first} answers, the email arrives in your own inbox, not here.` }
      </Typography>
      <Button variant="outlined" color="inherit" onClick={ onFollowUp }>Write another email</Button>
    </AnsweredRoot>
  );
}
