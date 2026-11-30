'use client';

import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import Toast from '@/shared/components/Toast';
import { TOAST_STATUS } from '@/shared/constants/toast';
import { SERVICE_LABELS } from '@/features/contact/constants/services';
import useConfirm from '@/features/admin-shell/hooks/useConfirm';
import { useEffect, useRef, useState } from 'react';
import AnsweredPanel from '../AnsweredPanel';
import ContactInfoPanel from '../ContactInfoPanel';
import ConversationThread from '../ConversationThread';
import ReplyComposer from '../ReplyComposer';
import StatusBar from '../StatusBar';
import { ConversationColumn, HeaderText, ModalBody, ModalHeader, ModalState, ReplyColumn } from './ContactDetailModal.styles';
import { errorMessage, useContactDetail } from '../../hooks/useContactDetail';
import { useReplyComposer } from '../../hooks/useReplyComposer';

const displayName = contact => contact.name || `${contact.firstname || ''} ${contact.lastname || ''}`.trim() || 'Someone';

/** One message and its replies: the conversation on the left, the reply on the right. */
export default function ContactDetailModal( { contactId, open, onOpenChange, onStatusUpdate } ) {
  const compact = useMediaQuery( '(max-width: 680px)' );
  const replyColumnRef = useRef( null );
  const detail = useContactDetail( contactId, open, onStatusUpdate );
  const composer = useReplyComposer( {
    saveReply: detail.saveReply,
    generateDraft: detail.generateDraft,
    scrollContainerRef: replyColumnRef,
    recipientEmail: detail.contact?.email
  } );
  const [followUp, setFollowUp] = useState( false );
  const [confirm, confirmDialog] = useConfirm();
  const replyCount = detail.contact?.replies?.length || 0;
  // A sent reply closes the follow-up composer again.
  useEffect( () => { setFollowUp( false ); }, [replyCount, contactId] );

  const deleteReply = async ( replyId ) => {
    const emailed = ( contact?.replies || [] ).find( reply => reply.id === replyId )?.emailSent;
    const yes = await confirm( {
      title: 'Delete this reply?',
      message: emailed
        ? 'It is removed from this conversation only: the email is already in their inbox, so the message stays marked as answered.'
        : 'It is removed from this conversation. It was never emailed.',
      confirmLabel: 'Delete reply',
      danger: true
    } );
    if ( !yes ) {return;}
    try {
      await detail.deleteReply( replyId );
      Toast( { title: 'Reply deleted', type: TOAST_STATUS.success } );
    } catch ( deleteError ) {
      Toast( { title: errorMessage( deleteError, 'Could not delete the reply' ), type: TOAST_STATUS.error } );
    }
  };

  const requestClose = async () => {
    if ( composer.sending || composer.generating ) {return;}
    if ( composer.hasUnsentDraft ) {
      const yes = await confirm( {
        title: 'Close without sending?',
        message: 'The reply you are writing has not been sent and will be lost.',
        confirmLabel: 'Close and discard',
        cancelLabel: 'Keep writing',
        danger: true
      } );
      if ( !yes ) {return;}
    }
    onOpenChange( false );
  };

  if ( !open ) {return null;}
  const { contact, loading, error } = detail;
  const busy = composer.sending || composer.generating;
  const latest = contact?.replies?.[0];
  // With a reply on record and nothing being written, say what happened to it instead
  // of showing an empty composer.
  const showReplyState = Boolean( latest ) && !followUp && composer.editingReplyId === null && !composer.message.trim() && !busy;
  const stopWriting = () => {
    composer.cancel();
    setFollowUp( false );
  };

  return (
    <>
      <Dialog
        open={ open }
        onClose={ requestClose }
        disablePortal
        fullScreen={ compact }
        fullWidth
        maxWidth={ false }
        aria-labelledby="message-title"
        slotProps={ { paper: { sx: {
          width: compact ? '100%' : 'min(1180px, calc(100vw - 48px))',
          height: compact ? '100dvh' : 'min(860px, calc(100dvh - 48px))',
          maxHeight: compact ? '100dvh' : 'min(860px, calc(100dvh - 48px))',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          borderRadius: compact ? 0 : 2.5,
          bgcolor: 'background.default',
          backgroundImage: 'none',
          boxShadow: '0 24px 64px rgba(0, 0, 0, .28)'
        } } } }
      >
        <ModalHeader component="header">
          <HeaderText>
            <Typography component="h2" id="message-title">{ contact ? displayName( contact ) : 'Message' }</Typography>
            { contact && (
              <Typography component="p">
                { SERVICE_LABELS[contact.service] || 'General message' }
                { contact.isTest ? ' · marked as a test' : '' }
              </Typography>
            ) }
          </HeaderText>
          { contact && <StatusBar contact={ contact } updating={ detail.updating } onStatusChange={ detail.updateStatus } onTestChange={ detail.updateTestFlag } /> }
          <IconButton onClick={ requestClose } aria-label="Close" disabled={ busy } sx={ { mt: -.5 } }>
            <CloseOutlinedIcon />
          </IconButton>
        </ModalHeader>

        { loading && !contact && (
          <ModalState><CircularProgress size={ 28 } color="inherit" aria-label="Loading the message" /></ModalState>
        ) }
        { error && !contact && (
          <ModalState><Typography role="alert" color="error.main">{ error }</Typography></ModalState>
        ) }

        { contact && (
          <ModalBody>
            <ConversationColumn>
              <ConversationThread contact={ contact } replies={ contact.replies || [] } disabled={ busy } onEdit={ composer.start } onDelete={ deleteReply } />
              <ContactInfoPanel contact={ contact } />
            </ConversationColumn>
            <ReplyColumn ref={ replyColumnRef }>
              { showReplyState
                ? <AnsweredPanel contact={ contact } reply={ latest } onFollowUp={ () => setFollowUp( true ) } onSendSaved={ () => composer.start( latest ) } />
                : <ReplyComposer composer={ composer } contact={ contact } followUp={ Boolean( latest ) } onCancel={ latest ? stopWriting : undefined } /> }
            </ReplyColumn>
          </ModalBody>
        ) }
      </Dialog>
      { confirmDialog }
    </>
  );
}
