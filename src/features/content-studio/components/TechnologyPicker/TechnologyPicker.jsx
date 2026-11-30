'use client';

import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import { TECHNOLOGIES, TECHNOLOGY_CATEGORIES, canonicalTechnology, findTechnology, normalizeTechnology } from '@/features/catalogs/technologies';
import SkillIcon from '@/features/portfolio/components/SkillIcon';
import { useMemo, useState } from 'react';

const CATEGORY_LABELS = Object.fromEntries( TECHNOLOGY_CATEGORIES );
const CATEGORY_ORDER = TECHNOLOGY_CATEGORIES.map( ( [key] ) => key );
const inDialog = { disablePortal: true };

// Search matches the name and every alias, ignoring case, spaces, dots and hyphens.
const filter = createFilterOptions( { stringify: option => [option.name, ...( option.aliases || [] )].map( normalizeTechnology ).join( ' ' ) } );

/**
 * Chooses technologies from the catalog (grouped, searchable by alias) or adds a custom one.
 * Every value is stored as its catalog name ("reactjs" → "React") and duplicates are dropped. Any
 * number can be picked (`max` caps them only when given); many chips scroll inside the field. `extra` adds custom names already used elsewhere in the content.
 * Names in `exclude` are refused, even when typed; `whereUsed(name)` names where each one already is.
 */
export default function TechnologyPicker( { label, value, onChange, max, extra = [], exclude = [], whereUsed, helperText, error = false, id } ) {
  const selected = Array.isArray( value ) ? value : [];
  const [refused, setRefused] = useState( '' );
  const options = useMemo( () => {
    const known = new Set( TECHNOLOGIES.map( item => item.name ) );
    const custom = [...new Set( extra.map( canonicalTechnology ) )]
      .filter( name => name && !known.has( name ) )
      .map( name => ( { name, category: 'custom', aliases: [] } ) );
    const excluded = new Set( exclude.map( name => canonicalTechnology( name ).toLowerCase() ) );
    return [...TECHNOLOGIES, ...custom]
      .filter( item => !excluded.has( item.name.toLowerCase() ) )
      .sort( ( a, b ) => ( CATEGORY_ORDER.indexOf( a.category ) + 1 || 99 ) - ( CATEGORY_ORDER.indexOf( b.category ) + 1 || 99 ) );
  }, [extra, exclude] );

  const handleChange = ( _, next ) => {
    const names = [];
    let refusedName = '';
    next.forEach( item => {
      const name = canonicalTechnology( typeof item === 'string' ? item : item.inputValue || item.name ).slice( 0, 40 ).replace( /[<>]/g, '' );
      // A name already used elsewhere (another skill group) is refused, even when typed.
      const taken = exclude.some( other => canonicalTechnology( other ).toLowerCase() === name.toLowerCase() );
      if ( taken ) {refusedName = name;}
      if ( name && !taken && !names.some( existing => existing.toLowerCase() === name.toLowerCase() ) ) {names.push( name );}
    } );
    const place = refusedName && whereUsed ? whereUsed( refusedName ) : '';
    setRefused( refusedName ? `${refusedName} is already in ${place || 'another group'}. Keep it in one place.` : '' );
    onChange( max ? names.slice( 0, max ) : names );
  };

  const full = Boolean( max ) && selected.length >= max;

  return (
    <Autocomplete
      id={ id }
      multiple
      freeSolo
      filterSelectedOptions
      options={ full ? [] : options }
      value={ selected }
      onChange={ handleChange }
      groupBy={ option => CATEGORY_LABELS[option.category] || 'Used elsewhere in your content' }
      getOptionLabel={ option => ( typeof option === 'string' ? option : option.inputValue ? `Add "${option.inputValue}"` : option.name ) }
      isOptionEqualToValue={ ( option, current ) => option.name === ( typeof current === 'string' ? current : current.name ) }
      filterOptions={ ( list, state ) => {
        const found = filter( list, state );
        const typed = state.inputValue.trim();
        // Offer the typed text as a custom entry only when it is not a catalog technology.
        if ( typed && !findTechnology( typed ) && !found.some( item => item.name.toLowerCase() === typed.toLowerCase() ) ) {
          found.push( { inputValue: typed, name: typed, category: 'custom-new', aliases: [] } );
        }
        return found;
      } }
      renderOption={ ( { key, ...props }, option ) => (
        <Box component="li" key={ key } { ...props } sx={ { gap: 1 } }>
          <Box component="span" sx={ { width: 18, display: 'inline-flex', justifyContent: 'center', color: 'text.secondary' } }><SkillIcon name={ option.name } /></Box>
          { option.inputValue ? `Add "${option.inputValue}" as a custom technology` : option.name }
        </Box>
      ) }
      renderValue={ ( items, getItemProps ) => items.map( ( item, index ) => {
        const { key, ...chipProps } = getItemProps( { index } );
        const name = typeof item === 'string' ? item : item.name;
        return <Chip key={ key } size="small" variant="outlined" icon={ <SkillIcon name={ name } /> } label={ name } { ...chipProps } />;
      } ) }
      slotProps={ { popper: inDialog } }
      sx={ { '& .MuiAutocomplete-inputRoot': { maxHeight: 176, overflowY: 'auto', overscrollBehavior: 'contain' } } }
      renderInput={ params => (
        <TextField
          { ...params }
          label={ label }
          error={ Boolean( error || refused ) }
          placeholder={ full ? '' : 'Search, e.g. react or postgres' }
          helperText={ refused || helperText || ( full ? `That is the maximum of ${max}. Remove one to add another.` : `${max ? `${selected.length} of ${max}` : `${selected.length} picked`}. Pick from the list or type a new one and press Enter.` ) }
          slotProps={ { ...params.slotProps, inputLabel: { ...params.slotProps?.inputLabel, shrink: true } } }
        />
      ) }
    />
  );
}
