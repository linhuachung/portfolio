'use client';

import { useCallback, useRef, useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';

/**
 * `const [confirm, confirmDialog] = useConfirm()`; render `confirmDialog` once, then
 * `if ( await confirm( { title, message, confirmLabel, danger } ) ) { ... }`.
 */
export default function useConfirm() {
  const [question, setQuestion] = useState( null );
  const resolver = useRef( null );

  const confirm = useCallback( options => new Promise( resolve => {
    resolver.current = resolve;
    setQuestion( options );
  } ), [] );

  const answer = useCallback( value => {
    resolver.current?.( value );
    resolver.current = null;
    setQuestion( null );
  }, [] );

  const dialog = (
    <ConfirmDialog
      open={ Boolean( question ) }
      title={ question?.title || '' }
      message={ question?.message || '' }
      confirmLabel={ question?.confirmLabel }
      cancelLabel={ question?.cancelLabel }
      danger={ question?.danger }
      onAnswer={ answer }
    />
  );

  return [confirm, dialog];
}
