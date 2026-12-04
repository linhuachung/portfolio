'use client';

import { useState } from 'react';

// A private type, so a dragged entry is never mistaken for a file or dropped as text into a field.
const DRAG_TYPE = 'application/x-portfolio-reorder';

/** The list with the entry at `from` taken out and put back at `to`. */
export const moveItem = ( list, from, to ) => {
  if ( from === to || to < 0 || to >= list.length ) {return list;}
  const next = [...list];
  const [item] = next.splice( from, 1 );
  next.splice( to, 0, item );
  return next;
};

/** How an entry looks while it is dragged, and where it would land. */
export const DRAG_ROW_SX = {
  transition: 'opacity 120ms ease',
  '&[data-dragging]': { opacity: .45 },
  '&[data-over]': { outline: theme => `2px dashed ${theme.palette.primary.main}`, outlineOffset: 2, borderRadius: 1 }
};

/**
 * Drag-and-drop reordering for a list that keeps its arrow buttons (the keyboard way to reorder).
 * `rowProps( index )` goes on each entry and `handleProps( index )` on its grip. With `handle` (the
 * default) an entry drags only while its grip is held, so the text fields inside it stay selectable;
 * without it the whole entry drags. Drags that start in a nested list are left to that list.
 */
export default function useDragReorder( onMove, { handle = true } = {} ) {
  const [armed, setArmed] = useState( null );
  const [dragIndex, setDragIndex] = useState( null );
  const [overIndex, setOverIndex] = useState( null );
  const reset = () => {
    setArmed( null );
    setDragIndex( null );
    setOverIndex( null );
  };

  const rowProps = index => ( {
    draggable: handle ? armed === index : true,
    'data-dragging': dragIndex === index || undefined,
    'data-over': ( dragIndex !== null && dragIndex !== index && overIndex === index ) || undefined,
    onDragStart: event => {
      if ( event.target !== event.currentTarget ) {return;}
      if ( handle && armed !== index ) {
        event.preventDefault();
        return;
      }
      event.stopPropagation();
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData( DRAG_TYPE, String( index ) );
      setDragIndex( index );
    },
    onDragEnter: () => {
      if ( dragIndex !== null ) {setOverIndex( index );}
    },
    onDragOver: event => {
      if ( dragIndex === null ) {return;}
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
    },
    onDrop: event => {
      if ( dragIndex === null ) {return;}
      event.preventDefault();
      event.stopPropagation();
      if ( dragIndex !== index ) {onMove( dragIndex, index );}
      reset();
    },
    onDragEnd: reset
  } );

  const handleProps = index => ( {
    onPointerDown: () => setArmed( index ),
    onPointerUp: () => setArmed( null )
  } );

  return { rowProps, handleProps, dragging: dragIndex !== null };
}
