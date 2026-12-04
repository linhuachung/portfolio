'use client';

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import ArrowDownwardOutlinedIcon from '@mui/icons-material/ArrowDownwardOutlined';
import ArrowUpwardOutlinedIcon from '@mui/icons-material/ArrowUpwardOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import useDragReorder, { DRAG_ROW_SX, moveItem } from '../../hooks/useDragReorder';
import DragHandle from '../DragHandle';
import { GroupLabel } from '../ShapeField/ShapeField.styles';

/**
 * A short ordered list of sentences: one field per entry, add, remove and move. `hints[i]`
 * labels what entry i is used for on the site (e.g. the first contribution is "My part").
 * Reorder with the arrows or by dragging an entry's grip. `softLimit` shows a counter and turns it amber past the length that fits the page (a hint, never
 * a limit). Any number of entries; `max` caps them only when given. Past five, the entries scroll
 * inside the field so the dialog stays short.
 */
const SCROLL_AFTER = 5;

export default function ListEditor( { label, value, onChange, itemNoun = 'entry', max, hints = [], softLimit = 140, helperText, error = false } ) {
  const items = Array.isArray( value ) ? value : [];
  const fields = useRef( [] );
  const update = next => onChange( next );
  const move = ( index, step ) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    update( next );
  };
  const drag = useDragReorder( ( from, to ) => update( moveItem( items, from, to ) ) );
  // An empty entry must be filled before another is added: Add takes the owner to it instead.
  const [nudged, setNudged] = useState( -1 );
  const add = () => {
    const empty = items.findIndex( item => !String( item ?? '' ).trim() );
    if ( empty !== -1 ) {
      setNudged( empty );
      fields.current[empty]?.focus();
      fields.current[empty]?.scrollIntoView( { block: 'nearest' } );
      return;
    }
    setNudged( -1 );
    update( [...items, ''] );
    // The new entry may be below the scrolled part: bring it into view as it gets focus.
    requestAnimationFrame( () => {
      fields.current[items.length]?.focus();
      fields.current[items.length]?.scrollIntoView( { block: 'nearest' } );
    } );
  };

  return (
    <Box sx={ { display: 'grid', gap: 1.25 } } data-invalid={ error ? 'true' : undefined } tabIndex={ error ? -1 : undefined } role={ error ? 'group' : undefined } aria-label={ error ? `${label}: ${helperText}` : undefined }>
      <GroupLabel component="p">
        { label }
        <Typography component="span">{ max ? `${items.length} of ${max}` : String( items.length ) }</Typography>
      </GroupLabel>
      { helperText && <Typography component="p" sx={ { color: error ? 'error.main' : 'text.secondary', fontSize: '.82rem' } }>{ helperText }</Typography> }
      <Box sx={ items.length > SCROLL_AFTER ? { display: 'grid', gap: 1.25, maxHeight: '30rem', overflowY: 'auto', overscrollBehavior: 'contain', pt: 1, pr: .5 } : { display: 'contents' } }>
        { items.map( ( item, index ) => {
          const long = item.length > softLimit;
          const blocked = nudged === index && !item.trim();
          return (
            <Box key={ index } { ...drag.rowProps( index ) } sx={ { ...DRAG_ROW_SX, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 1, alignItems: 'start' } }>
              <TextField
                inputRef={ node => {fields.current[index] = node;} }
                label={ hints[index] || `${itemNoun.charAt( 0 ).toUpperCase()}${itemNoun.slice( 1 )} ${index + 1}` }
                value={ item }
                onChange={ event => update( items.map( ( current, position ) => ( position === index ? event.target.value : current ) ) ) }
                multiline
                minRows={ 1 }
                fullWidth
                error={ blocked }
                helperText={ blocked ? `Fill this in, or remove it, before adding another ${itemNoun}.` : `${item.length} / ${softLimit}${long ? ' · may be cut short on small screens' : ''}` }
                slotProps={ { inputLabel: { shrink: true }, formHelperText: { sx: { color: blocked ? 'error.main' : long ? 'warning.main' : undefined } } } }
              />
              <Box sx={ { display: 'flex', alignItems: 'center', pt: .75 } }>
                { items.length > 1 && <DragHandle { ...drag.handleProps( index ) } /> }
                <IconButton size="small" aria-label={ `Move ${itemNoun} ${index + 1} up` } disabled={ index === 0 } onClick={ () => move( index, -1 ) }><ArrowUpwardOutlinedIcon fontSize="small" /></IconButton>
                <IconButton size="small" aria-label={ `Move ${itemNoun} ${index + 1} down` } disabled={ index === items.length - 1 } onClick={ () => move( index, 1 ) }><ArrowDownwardOutlinedIcon fontSize="small" /></IconButton>
                <IconButton size="small" aria-label={ `Remove ${itemNoun} ${index + 1}` } onClick={ () => update( items.filter( ( _, position ) => position !== index ) ) }><CloseOutlinedIcon fontSize="small" /></IconButton>
              </Box>
            </Box>
          );
        } ) }
      </Box>
      { ( !max || items.length < max ) && (
        <Button size="small" color="inherit" variant="outlined" startIcon={ <AddOutlinedIcon /> } onClick={ add } sx={ { justifySelf: 'start' } }>
          { `Add ${itemNoun}` }
        </Button>
      ) }
    </Box>
  );
}
