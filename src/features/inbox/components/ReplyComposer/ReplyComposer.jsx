'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { REPLY_SENDER, REPLY_SENDER_TITLE, REPLY_SIGN_OFF, REPLY_SUBJECT } from '../../constants/reply-email';
import { inkButtonSx } from '../../styles/ContactDetail.styles';
import AiDraftToolbar from '../AiDraftToolbar';
import { ComposerFooter, ComposerHead, EmailFrame, EmailLine, EmailStatic } from './ReplyComposer.styles';

/**
 * The reply, shown as the email the recipient will get: the greeting and signature
 * come from the email template, the body is what the owner writes or the AI drafts.
 */
export default function ReplyComposer( { composer, contact, followUp = false, onCancel } ) {
  const first = ( contact?.firstname || contact?.name || '' ).trim().split( /\s+/ )[0];
  const isEditing = composer.editingReplyId !== null;
  const locked = composer.generating || composer.sending;

  return (
    <Box ref={ composer.panelRef } sx={ { display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minHeight: 0 } }>
      <ComposerHead>
        <Typography component="h3">{ isEditing ? 'Edit and send again' : followUp ? `Another email to ${first || 'them'}` : 'Your reply' }</Typography>
        { ( isEditing || onCancel ) && <Button size="small" color="inherit" onClick={ onCancel || composer.cancel } disabled={ locked }>Cancel</Button> }
      </ComposerHead>

      { !isEditing && <AiDraftToolbar composer={ composer } /> }
      { composer.aiError && <Typography role="alert" component="p" sx={ { color: 'error.main', fontSize: '.85rem' } }>{ composer.aiError }</Typography> }

      <EmailFrame aria-busy={ composer.generating }>
        <EmailLine>
          <Typography component="span">To</Typography>
          <Typography component="span">{ contact?.email }</Typography>
        </EmailLine>
        <EmailLine>
          <Typography component="span">Subject</Typography>
          <Typography component="span">{ REPLY_SUBJECT }</Typography>
        </EmailLine>
        <Box sx={ { display: 'grid', gap: 1.5, p: 2, flex: 1 } }>
          <EmailStatic component="p" data-auto>
            Hi
            { ' ' }
            { contact?.name || 'there' }
            ,
          </EmailStatic>
          <TextField
            inputRef={ composer.inputRef }
            name="replyMessage"
            value={ composer.message }
            onChange={ event => composer.setMessage( event.target.value ) }
            placeholder={ composer.generating ? 'Writing a draft…' : 'Write your reply, or let AI write a first draft.' }
            disabled={ locked }
            error={ Boolean( composer.validationError ) }
            helperText={ composer.validationError || undefined }
            slotProps={ { htmlInput: { 'aria-label': 'Reply message' } } }
            fullWidth
            multiline
            minRows={ 8 }
            sx={ { '& .MuiInputBase-root': { fontSize: '.95rem', lineHeight: 1.65, alignItems: 'flex-start' } } }
          />
          <EmailStatic component="p" data-auto>
            { REPLY_SIGN_OFF }
            <Box component="span">{ REPLY_SENDER }</Box>
            <Box component="span">{ REPLY_SENDER_TITLE }</Box>
          </EmailStatic>
        </Box>
      </EmailFrame>

      <ComposerFooter>
        <Typography component="p">Greeting and signature are added automatically. Nothing is sent until you press Send.</Typography>
        <Button
          variant="contained"
          onClick={ composer.send }
          disabled={ locked }
          sx={ inkButtonSx }
          startIcon={ composer.sending ? <CircularProgress size={ 16 } color="inherit" aria-hidden="true" /> : undefined }
        >
          { composer.sending ? 'Sending…' : isEditing ? 'Update and send' : 'Send reply' }
        </Button>
      </ComposerFooter>
    </Box>
  );
}
