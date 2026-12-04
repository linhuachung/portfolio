'use client';

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import ArrowDownwardOutlinedIcon from '@mui/icons-material/ArrowDownwardOutlined';
import ArrowUpwardOutlinedIcon from '@mui/icons-material/ArrowUpwardOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { blankFrom, isLongText, kindOf, labelFor, linesToList, pairsToText, textToPairs, unionOf } from '../../utils/content-form';
import { hintFor } from '../../utils/field-hints';
import useDragReorder, { DRAG_ROW_SX, moveItem } from '../../hooks/useDragReorder';
import DragHandle from '../DragHandle';
import GalleryField from '../GalleryField';
import { FieldGrid, GroupLabel, ItemList } from './ShapeField.styles';

// Labels always sit above the field, as on every other admin form.
const labelAbove = { inputLabel: { shrink: true } };

const itemTitle = ( item, noun, index ) => item?.title || item?.name || item?.company || item?.school || item?.group || `${labelFor( noun )} ${index + 1}`;

/** Whether a field needs the full row: long text, lists and groups do. */
function isWide( key, value, example ) {
  const kind = kindOf( example ) === 'empty' ? kindOf( value ) : kindOf( example );
  return kind === 'array' || kind === 'object' || isLongText( key, value );
}

function ListOfGroups( { name, value, sample, onChange, itemNoun } ) {
  const union = unionOf( sample );
  const items = Array.isArray( value ) ? value : [];
  const [open, setOpen] = useState( items.length === 1 ? 0 : -1 );
  const move = ( index, step ) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange( next );
    setOpen( index + step );
  };
  const drag = useDragReorder( ( from, to ) => {
    onChange( moveItem( items, from, to ) );
    setOpen( to );
  } );
  const add = () => {
    onChange( [...items, blankFrom( union )] );
    setOpen( items.length );
  };

  return (
    <Box sx={ { display: 'grid', gap: 1 } }>
      <GroupLabel component="p">
        { labelFor( name ) }
        <Typography component="span">{ items.length }</Typography>
      </GroupLabel>
      <ItemList>
        { items.map( ( item, index ) => (
          <Accordion
            key={ index }
            { ...drag.rowProps( index ) }
            sx={ DRAG_ROW_SX }
            expanded={ open === index }
            onChange={ ( _, expanded ) => setOpen( expanded ? index : -1 ) }
            disableGutters
            elevation={ 0 }
          >
            <AccordionSummary expandIcon={ <ExpandMoreOutlinedIcon /> }>
              <Typography component="span" sx={ { flex: 1, fontWeight: 600, fontSize: '.92rem' } }>{ itemTitle( item, itemNoun, index ) }</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <ShapeField
                name=""
                value={ item }
                example={ union }
                onChange={ next => onChange( items.map( ( current, position ) => ( position === index ? next : current ) ) ) }
              />
              <Box sx={ { display: 'flex', gap: .5, mt: 2, pt: 1.5, borderTop: 1, borderColor: 'divider' } }>
                { items.length > 1 && <DragHandle { ...drag.handleProps( index ) } /> }
                <IconButton size="small" aria-label="Move up" disabled={ index === 0 } onClick={ () => move( index, -1 ) }><ArrowUpwardOutlinedIcon fontSize="small" /></IconButton>
                <IconButton size="small" aria-label="Move down" disabled={ index === items.length - 1 } onClick={ () => move( index, 1 ) }><ArrowDownwardOutlinedIcon fontSize="small" /></IconButton>
                <Button size="small" color="error" startIcon={ <DeleteOutlineOutlinedIcon fontSize="small" /> } onClick={ () => onChange( items.filter( ( _, position ) => position !== index ) ) } sx={ { ml: 'auto' } }>
                  { `Remove ${itemNoun}` }
                </Button>
              </Box>
            </AccordionDetails>
          </Accordion>
        ) ) }
      </ItemList>
      <Button size="small" color="inherit" variant="outlined" startIcon={ <AddOutlinedIcon /> } onClick={ add } sx={ { justifySelf: 'start' } }>
        { `Add ${itemNoun}` }
      </Button>
    </Box>
  );
}

/**
 * One form control for `value`, chosen from the stored data's shape (`example`):
 * text, number, a list of lines, label | value pairs, a group of fields, or a list
 * of groups that fold open one at a time.
 */
export default function ShapeField( { name, value, example, onChange, itemNoun = 'entry' } ) {
  const shape = kindOf( example ) === 'empty' ? kindOf( value ) : kindOf( example );
  const label = labelFor( name );
  const hint = hintFor( name );

  if ( shape === 'array' ) {
    // A value of the wrong kind edits as an empty list instead of crashing the dialog.
    const list = Array.isArray( value ) ? value : [];
    // A project's images are files to pick, not text to type.
    if ( name === 'images' ) {return <GalleryField value={ list } onChange={ onChange } />;}
    const sample = Array.isArray( example ) && example.length ? example : list;
    const itemShape = kindOf( sample[0] );
    if ( itemShape === 'string' || itemShape === 'empty' && !sample.length ) {
      return (
        <TextField
          label={ label }
          value={ list.join( '\n' ) }
          onChange={ event => onChange( linesToList( event.target.value ) ) }
          helperText={ hint || 'One per line' }
          multiline
          minRows={ 3 }
          fullWidth
          slotProps={ labelAbove }
        />
      );
    }
    if ( itemShape === 'array' ) {
      return (
        <TextField
          label={ label }
          value={ pairsToText( list ) }
          onChange={ event => onChange( textToPairs( event.target.value ) ) }
          helperText="One per line, written as: label | value"
          multiline
          minRows={ 3 }
          fullWidth
          slotProps={ labelAbove }
        />
      );
    }
    return <ListOfGroups name={ name } value={ list } sample={ sample } onChange={ onChange } itemNoun={ itemNoun } />;
  }

  if ( shape === 'object' ) {
    const record = kindOf( value ) === 'object' ? value : {};
    const keys = Object.keys( { ...example, ...record } );
    const fields = (
      <FieldGrid>
        { keys.map( key => (
          <Box key={ key } data-wide={ isWide( key, record[key], example?.[key] ) || undefined }>
            <ShapeField
              name={ key }
              value={ record[key] }
              example={ example?.[key] ?? record[key] }
              onChange={ next => onChange( { ...record, [key]: next } ) }
              itemNoun={ labelFor( key ).replace( /s$/, '' ).toLowerCase() }
            />
          </Box>
        ) ) }
      </FieldGrid>
    );
    if ( !name ) {return fields;}
    return (
      <Box sx={ { display: 'grid', gap: 1 } }>
        <GroupLabel component="p">{ label }</GroupLabel>
        { fields }
      </Box>
    );
  }

  if ( shape === 'number' ) {
    return <TextField label={ label } type="number" value={ value ?? 0 } onChange={ event => onChange( Number( event.target.value ) ) } helperText={ hint } fullWidth slotProps={ labelAbove } />;
  }

  // Text, or an optional value stored as empty: empty text saves as "nothing".
  const optional = kindOf( example ) === 'empty';
  const long = isLongText( name, value );
  return (
    <TextField
      label={ label }
      value={ value ?? '' }
      onChange={ event => onChange( optional && event.target.value === '' ? null : event.target.value ) }
      helperText={ hint || ( optional ? 'Optional' : undefined ) }
      multiline={ long }
      minRows={ long ? 3 : undefined }
      fullWidth
      slotProps={ labelAbove }
    />
  );
}
