'use client';

import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import AdminDialog from '@/features/admin-shell/components/AdminDialog';
import useConfirm from '@/features/admin-shell/hooks/useConfirm';
import { inkButtonSx } from '@/features/admin-shell/styles/Admin.styles';
import { useEffect, useMemo, useRef, useState } from 'react';
import Toast from '@/shared/components/Toast';
import { TOAST_STATUS } from '@/shared/constants/toast';
import { pruneEmpty } from '../../utils/content-form';
import { readDraft, removeDraft, writeDraft } from '../../utils/device-drafts';
import ShapeField from '../ShapeField';

/**
 * Edits one value (a record or a whole section) in the admin dialog. `example` gives
 * the shape for fields the value does not have yet; `onSave` and `onDelete` resolve,
 * or throw with a message. Deleting asks first. With a `draftKey`, unsaved edits are kept on
 * this device (never on the site) and offered back the next time the same record opens.
 */
export default function ContentEditor( { open, title, subtitle, value, example, onClose, onSave, onDelete, deleteLabel = 'Delete', deleteQuestion, deleteBlocked, form: Form, formContext, prepare, validate, draftKey, isNew = false } ) {
  // The draft belongs to the value it was copied from. When the dialog switches to
  // another value (another section or record), the draft is replaced in the same
  // render, so a list field never receives the previous section's object.
  const [edit, setEdit] = useState( { source: value, draft: value } );
  if ( edit.source !== value ) {setEdit( { source: value, draft: value } );}
  const draft = edit.source === value ? edit.draft : value;
  const setDraft = next => setEdit( current => ( { ...current, draft: next } ) );
  const [busy, setBusy] = useState( '' );
  const [error, setError] = useState( '' );
  // A message (a refused delete, a failed save) is brought into view and announced.
  const errorRef = useRef( null );
  useEffect( () => {
    if ( error ) {requestAnimationFrame( () => { errorRef.current?.scrollIntoView( { block: 'nearest' } ); errorRef.current?.focus(); } );}
  }, [error] );
  // When the button that had focus disappears (Restore, Discard), focus stays in the dialog.
  const keepFocus = () => requestAnimationFrame( () => document.querySelector( '[role="dialog"]' )?.parentElement?.focus() );
  const [confirm, confirmDialog] = useConfirm();
  const dirty = useMemo( () => JSON.stringify( draft ) !== JSON.stringify( value ), [draft, value] );
  // Field problems show after the first save attempt, then update as the owner fixes them.
  const [checked, setChecked] = useState( false );
  const errors = useMemo( () => ( validate && draft ? validate( draft ) : {} ), [validate, draft] );
  const problems = Object.keys( errors ).length;

  useEffect( () => {
    if ( open ) {
      setError( '' );
      setChecked( false );
    }
  }, [open, value] );

  // A draft kept on this device for this record, offered back when the dialog opens.
  const [restorable, setRestorable] = useState( null );
  useEffect( () => {
    if ( !open || !draftKey ) {
      setRestorable( null );
      return;
    }
    const kept = readDraft( draftKey );
    setRestorable( kept && JSON.stringify( kept.value ) !== JSON.stringify( value ) ? kept : null );
  }, [open, draftKey, value] );

  // Unsaved edits are written to this device a moment after typing stops.
  useEffect( () => {
    if ( !open || !draftKey || !dirty || restorable ) {return undefined;}
    const timer = setTimeout( () => writeDraft( draftKey, draft ), 600 );
    return () => clearTimeout( timer );
  }, [open, draftKey, dirty, draft, restorable] );

  const save = () => {
    if ( problems ) {
      setChecked( true );
      setError( `Fix ${problems === 1 ? 'the highlighted field' : `the ${problems} highlighted fields`} to save.` );
      // Take the owner to the first problem.
      requestAnimationFrame( () => document.querySelector( '[role="dialog"] [aria-invalid="true"], [role="dialog"] [data-invalid="true"]' )?.focus() );
      return;
    }
    run( 'save', () => onSave( prepare ? prepare( draft ) : pruneEmpty( draft, value ) ) );
  };

  const run = async ( kind, action ) => {
    setBusy( kind );
    setError( '' );
    try {
      await action();
      if ( draftKey ) {removeDraft( draftKey );}
      onClose();
    } catch ( saveError ) {
      setError( saveError?.response?.data?.message || saveError?.message || 'Could not save.' );
    } finally {
      setBusy( '' );
    }
  };

  const requestClose = async () => {
    if ( busy ) {return;}
    if ( dirty && draftKey ) {
      // Nothing is lost: the edits stay on this device until saved or discarded.
      if ( writeDraft( draftKey, draft ) ) {
        Toast( { title: 'Kept as a draft on this device. It is not on the site yet.', type: TOAST_STATUS.info } );
        onClose();
        return;
      }
      // This browser cannot keep drafts: ask, as without drafts.
    }
    if ( dirty && !await confirm( { title: 'Discard your changes?', message: 'You changed this entry but did not save. Closing loses those changes.', confirmLabel: 'Discard changes', cancelLabel: 'Keep editing', danger: true } ) ) {return;}
    onClose();
  };

  const discardDraft = () => {
    if ( draftKey ) {removeDraft( draftKey );}
    setRestorable( null );
    setDraft( value );
    keepFocus();
  };

  const requestDelete = async () => {
    // Something on the site still points at this record: say what, instead of breaking it.
    if ( deleteBlocked ) {
      setError( deleteBlocked );
      return;
    }
    const yes = await confirm( {
      title: `${deleteLabel}?`,
      message: deleteQuestion || 'It disappears from the public site straight away. This cannot be undone.',
      confirmLabel: deleteLabel,
      danger: true
    } );
    if ( yes ) {await run( 'delete', onDelete );}
  };

  return (
    <>
      <AdminDialog
        open={ open }
        onClose={ requestClose }
        title={ title }
        subtitle={ subtitle || 'Saving publishes the change to the public site at once.' }
        busy={ Boolean( busy ) }
        labelId="content-editor-title"
        footer={ (
          <>
            { onDelete && (
              <Button color="error" startIcon={ busy === 'delete' ? <CircularProgress size={ 16 } color="inherit" /> : <DeleteOutlineOutlinedIcon /> } onClick={ requestDelete } disabled={ Boolean( busy ) }>
                { deleteLabel }
              </Button>
            ) }
            <Box sx={ { flex: 1 } } />
            <Typography component="span" sx={ { color: dirty ? 'warning.main' : 'text.secondary', fontSize: '.82rem', fontWeight: dirty ? 600 : 400 } } aria-live="polite">
              { dirty ? 'Unsaved changes' : 'No changes yet' }
            </Typography>
            { dirty && draftKey && <Button color="inherit" onClick={ discardDraft } disabled={ Boolean( busy ) }>Discard changes</Button> }
            <Button color="inherit" onClick={ requestClose } disabled={ Boolean( busy ) }>{ dirty && draftKey ? 'Close' : 'Cancel' }</Button>
            <Button
              variant="contained"
              onClick={ save }
              disabled={ Boolean( busy ) || ( !dirty && !isNew ) }
              startIcon={ busy === 'save' ? <CircularProgress size={ 16 } color="inherit" /> : undefined }
              sx={ inkButtonSx }
            >
              { busy === 'save' ? 'Saving…' : 'Save and publish' }
            </Button>
          </>
        ) }
      >
        { restorable && (
          <Alert
            severity="info"
            variant="outlined"
            sx={ { mb: 2.5 } }
            action={ (
              <>
                <Button color="inherit" size="small" onClick={ () => { setDraft( restorable.value ); setRestorable( null ); keepFocus(); } }>Restore</Button>
                <Button color="inherit" size="small" onClick={ discardDraft }>Discard</Button>
              </>
            ) }
          >
            { `You have unsaved changes from ${new Date( restorable.savedAt ).toLocaleString( 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } )}, kept on this device only.` }
          </Alert>
        ) }
        { error && <Alert ref={ errorRef } tabIndex={ -1 } severity="error" variant="outlined" sx={ { mb: 2.5 } }>{ error }</Alert> }
        { open && Form && draft && <Form value={ draft } onChange={ setDraft } errors={ checked ? errors : {} } context={ formContext } /> }
        { open && !Form && <ShapeField name="" value={ draft } example={ example ?? value } onChange={ setDraft } /> }
      </AdminDialog>
      { confirmDialog }
    </>
  );
}
