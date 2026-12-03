// Unsaved edits kept in this browser only (localStorage), so closing a dialog or reloading the
// tab loses nothing. Nothing here reaches the site: a draft is published only by saving it.
// Every call fails silently when storage is unavailable (private mode, full quota).

const PREFIX = 'portfolio:draft:';

const storage = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
};

/** `{ value, savedAt }` for `key`, or null. */
export function readDraft( key ) {
  try {
    const raw = storage()?.getItem( PREFIX + key );
    const draft = raw ? JSON.parse( raw ) : null;
    return draft && typeof draft === 'object' && 'value' in draft ? draft : null;
  } catch {
    return null;
  }
}

/** True when the draft was kept. */
export function writeDraft( key, value ) {
  try {
    const target = storage();
    if ( !target ) {return false;}
    target.setItem( PREFIX + key, JSON.stringify( { value, savedAt: new Date().toISOString() } ) );
    return true;
  } catch {
    // Storage full or blocked: the draft is not kept.
    return false;
  }
}

export function removeDraft( key ) {
  try {
    storage()?.removeItem( PREFIX + key );
  } catch {
    // Nothing to do.
  }
}

export const hasDraft = key => Boolean( readDraft( key ) );

/** True when a draft for `key` is kept and still differs from `current` (what is saved). */
export const hasPendingDraft = ( key, current ) => {
  const kept = readDraft( key );
  return Boolean( kept ) && JSON.stringify( kept.value ) !== JSON.stringify( current );
};
