'use client';

import { useCallback, useMemo, useState } from 'react';
import ContentEditor from '../../components/ContentEditor';
import { blankFrom, unionOf } from '../../utils/content-form';

/**
 * Edit, add and delete records of one list section (experiences, projects, education).
 * Returns `edit(index, options)`, `add(preset)`, `duplicate(index)` and the dialog to render once.
 *
 * With a dedicated `form`, the record's rules come with it: `blank()` is a new record's draft,
 * `prepare(draft, ctx)` derives what the owner does not type, `validate(draft, ctx)` returns
 * field errors, and `finalize(list, record)` adjusts the whole list (ordering, ending the
 * previous current role). `ctx` is `{ others, context, isNew, focus }`. `onSaved(record, { isNew })`
 * runs after a successful save. `copy(record)` turns a record into the draft of its duplicate.
 */
export default function useRecordEditor( { sectionKey, records = [], save, noun, form, blank, prepare, validate, finalize, deleteBlocker, context, onSaved, copy } ) {
  const [target, setTarget] = useState( null );
  // What a new record starts from (a preset role, a duplicated record), and where the form opens.
  const [preset, setPreset] = useState( null );
  const [focus, setFocus] = useState( null );
  const [duplicateOf, setDuplicateOf] = useState( null );
  const example = useMemo( () => unionOf( records ), [records] );
  const isNew = target === 'new';
  // Stable while the dialog is open, so typing is never reset by a re-render.
  const value = useMemo( () => {
    if ( !isNew ) {return records[target];}
    return { ...( blank ? blank() : blankFrom( example ) ), ...( preset || {} ) };
  }, [isNew, blank, example, records, target, preset] );
  const others = useMemo( () => records.filter( ( _, index ) => isNew || index !== target ), [records, isNew, target] );
  const name = value?.title || value?.company || value?.school || value?.name || '';
  // Unsaved edits are kept per record, or per new record (in a role, for a new project).
  // A duplicate keeps its own draft, apart from a new record started in the same role.
  const draftKey = target === null ? null : isNew ? `${sectionKey}:${duplicateOf ? `copy:${duplicateOf}` : `new:${preset?.experienceSlug || ''}`}` : `${sectionKey}:${value?.slug || target}`;

  const ctx = useMemo( () => ( { others, context, isNew, focus } ), [others, context, isNew, focus] );
  const prepareDraft = useCallback( draft => ( prepare ? prepare( draft, ctx ) : draft ), [prepare, ctx] );
  const validateDraft = useCallback( draft => ( validate ? validate( draft, ctx ) : {} ), [validate, ctx] );

  const store = async record => {
    const list = isNew ? [...records, record] : records.map( ( item, index ) => ( index === target ? record : item ) );
    await save( sectionKey, finalize ? finalize( list, record ) : list );
    onSaved?.( record, { isNew } );
  };

  const open = ( next, options = {} ) => {
    setPreset( options.preset || null );
    setFocus( options.focus || null );
    setDuplicateOf( options.duplicateOf || null );
    setTarget( next );
  };

  const dialog = (
    <ContentEditor
      open={ target !== null }
      title={ isNew ? `Add a ${noun}` : `Edit ${name || noun}` }
      subtitle={ isNew ? `Fill in the new ${noun}. It appears on the public site when you save.` : undefined }
      value={ value }
      example={ example }
      onClose={ () => setTarget( null ) }
      onSave={ store }
      onDelete={ isNew ? undefined : () => {
        const list = records.filter( ( _, index ) => index !== target );
        return save( sectionKey, finalize ? finalize( list, null ) : list );
      } }
      deleteLabel={ `Delete this ${noun}` }
      deleteQuestion={ `${name || `This ${noun}`} disappears from the public site straight away. This cannot be undone.` }
      deleteBlocked={ !isNew && value && deleteBlocker ? deleteBlocker( value ) : '' }
      form={ form }
      formContext={ form ? ctx : undefined }
      prepare={ prepare ? prepareDraft : undefined }
      validate={ validate ? validateDraft : undefined }
      draftKey={ draftKey }
      isNew={ isNew }
    />
  );

  return {
    edit: ( index, options ) => open( index, options ),
    // A click event is not a preset: `onClick={ editor.add }` starts from a blank record.
    add: preset => open( 'new', { preset: preset && typeof preset === 'object' && !preset.nativeEvent ? preset : null } ),
    duplicate: index => open( 'new', { preset: copy ? copy( records[index] ) : { ...records[index], slug: '' }, duplicateOf: records[index]?.slug } ),
    dialog
  };
}
