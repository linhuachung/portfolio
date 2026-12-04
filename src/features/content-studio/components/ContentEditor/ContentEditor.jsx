'use client';

import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import AdminDialog from '@/features/admin-shell/components/AdminDialog';
import useConfirm from '@/features/admin-shell/hooks/useConfirm';
import { inkButtonSx } from '@/features/admin-shell/styles/Admin.styles';
import { useEffect, useMemo, useRef, useState } from 'react';
import Toast from '@/shared/components/Toast';
import { TOAST_STATUS } from '@/shared/constants/toast';
import { pruneEmpty } from '../../utils/content-form';
import { readDraft, removeDraft, writeDraft } from '../../utils/device-drafts';
import ShapeField from '../ShapeField';

// Read out by screen readers ("Unsaved changes"), not shown: the Discard button says it on screen.
const VISUALLY_HIDDEN = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' };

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

  // A draft kept on this device for this record opens in the form, where it was left; a note
  // says it is not published yet. `resumedAt` is when that draft was kept.
  const [resumedAt, setResumedAt] = useState( null );
  useEffect( () => {
    if ( !open || !draftKey ) {
      setResumedAt( null );
      return;
    }
    const kept = readDraft( draftKey );
    const pending = kept && JSON.stringify( kept.value ) !== JSON.stringify( value );
    // A draft that matches what is saved (edited back, or saved elsewhere) has nothing to bring back: drop it.
    if ( kept && !pending ) {removeDraft( draftKey );}
    if ( pending ) {setEdit( { source: value, draft: kept.value } );}
    setResumedAt( pending ? kept.savedAt : null );
  }, [open, draftKey, value] );

  // Unsaved edits are written to this device a moment after typing stops.
  useEffect( () => {
    if ( !open || !draftKey || !dirty ) {return undefined;}
    const timer = setTimeout( () => writeDraft( draftKey, draft ), 600 );
    return () => clearTimeout( timer );
  }, [open, draftKey, dirty, draft] );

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
        Toast( { title: 'Your changes are kept on this device. Open it again to carry on; they are not on the site yet.', type: TOAST_STATUS.info } );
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
    setResumedAt( null );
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
            { /* Three things only: delete (a quiet icon, confirmed before it acts), then Close — or
                 Discard while there are changes, which is what tells you there are some — and Save. */ }
            { onDelete && (
              <Tooltip title={ deleteLabel }>
                <Box component="span">
                  <IconButton color="error" aria-label={ deleteLabel } onClick={ requestDelete } disabled={ Boolean( busy ) }>
                    { busy === 'delete' ? <CircularProgress size={ 18 } color="inherit" /> : <DeleteOutlineOutlinedIcon /> }
                  </IconButton>
                </Box>
              </Tooltip>
            ) }
            <Box sx={ { flex: 1 } } />
            <Box component="span" aria-live="polite" sx={ VISUALLY_HIDDEN }>{ dirty ? 'Unsaved changes' : '' }</Box>
            { dirty
              ? <Button color="inherit" onClick={ discardDraft } disabled={ Boolean( busy ) }>Discard</Button>
              : <Button color="inherit" onClick={ requestClose } disabled={ Boolean( busy ) }>Close</Button> }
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
        { resumedAt && dirty && (
          <Alert severity="warning" variant="outlined" sx={ { mb: 2.5 } }>
            { `Your unsaved changes from ${new Date( resumedAt ).toLocaleString( 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } )} are back below. They are on this device only: Save and publish to put them on the site, or Discard to go back to the published version.` }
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
