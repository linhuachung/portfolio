'use client';

import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { useMemo } from 'react';

const inDialog = { disablePortal: true };

/**
 * Free text with suggestions: pick a value you used before (or one from a catalog), or type a
 * new one. With `strict`, only the listed options can be chosen. Writes a plain string.
 */
export default function SuggestField( { label, value, onChange, options = [], strict = false, required = false, error, helperText, placeholder, maxLength = 120, id, groupBy } ) {
  const list = useMemo( () => [...new Set( options.filter( Boolean ) )], [options] );
  return (
    <Autocomplete
      id={ id }
      freeSolo={ !strict }
      autoSelect={ !strict }
      options={ list }
      groupBy={ groupBy }
      value={ value || ( strict ? null : '' ) }
      onChange={ ( _, next ) => onChange( ( next || '' ).toString().slice( 0, maxLength ) ) }
      onInputChange={ strict ? undefined : ( _, next, reason ) => {
        if ( reason === 'input' ) {onChange( next.slice( 0, maxLength ) );}
      } }
      slotProps={ { popper: inDialog } }
      renderInput={ params => (
        <TextField
          { ...params }
          label={ label }
          required={ required }
          error={ Boolean( error ) }
          helperText={ error || helperText }
          placeholder={ placeholder }
          slotProps={ { ...params.slotProps, inputLabel: { ...params.slotProps?.inputLabel, shrink: true }, htmlInput: { ...params.slotProps?.htmlInput, maxLength } } }
        />
      ) }
    />
  );
}
