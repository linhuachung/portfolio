'use client';

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { COMMON_RESULTS, DEGREE_KINDS, credentialLabelFor } from '@/features/catalogs/places-and-kinds';
import { parseMonthLabel } from '@/features/content/utils/dates';
import { blankProgram, educationYears } from '../../utils/record-rules';
import { FormGrid, FormSection } from '../FormLayout';
import MonthField from '../MonthField';
import SuggestField from '../SuggestField';
import UploadField from '../UploadField';

const labelAbove = { inputLabel: { shrink: true } };
const MAX_PROGRAMS = 4;

/** A school or course provider: years, then each program with its certificate and preview. */
export default function EducationForm( { value, onChange, errors = {}, context } ) {
  const { others = [] } = context || {};
  const set = ( key, next ) => onChange( { ...value, [key]: next } );
  const years = educationYears( value );
  const programs = value.programs || [];
  const setProgram = ( index, patch ) => set( 'programs', programs.map( ( program, position ) => ( position === index ? { ...program, ...patch } : program ) ) );
  const thisYear = new Date().getFullYear();

  return (
    <Box sx={ { display: 'grid', gap: 3 } }>
      <FormSection title="School">
        <FormGrid>
          <SuggestField label="School or provider" required value={ value.school } onChange={ next => set( 'school', next ) } options={ others.map( item => item.school ) } error={ errors.school } />
          <SuggestField
            label="Kind of study"
            required
            value={ value.kind }
            onChange={ next => set( 'kind', next ) }
            options={ DEGREE_KINDS }
            error={ errors.kind }
            helperText={ value.kind ? `Links read “${credentialLabelFor( value.kind )}”.` : 'e.g. Bachelor’s degree or Professional training.' }
          />
          <MonthField label="Started" yearOnly required value={ years.start } onChange={ next => set( '_startYear', next ) } max={ years.end || thisYear } error={ errors.dates && !years.start ? errors.dates : undefined } />
          <Box sx={ { display: 'grid', gap: .5 } }>
            <MonthField label="Finished" yearOnly value={ years.studying ? null : years.end } onChange={ next => set( '_endYear', next ) } min={ years.start || undefined } disabled={ years.studying } error={ errors.dates && years.start ? errors.dates : undefined } />
            <FormControlLabel control={ <Switch checked={ years.studying } onChange={ event => set( '_studying', event.target.checked ) } /> } label={ years.studying ? 'Still studying · shown as “Present”' : 'Still studying' } />
          </Box>
          { years.unreadable && (
            <Box data-wide><Alert severity="warning" variant="outlined">{ `The stored years “${value.dates}” could not be read. Pick them again.` }</Alert></Box>
          ) }
          <Box data-wide>
            <UploadField label="Logo" kind="image" required value={ value.logo } onChange={ next => set( 'logo', next ) } error={ errors.logo } helperText="A square logo reads best." />
          </Box>
        </FormGrid>
      </FormSection>

      <FormSection title="Programs" hint="Each program shows with its result and a link to the certificate.">
        { programs.map( ( program, index ) => {
          const issuedMonth = program._issuedMonth !== undefined ? program._issuedMonth : parseMonthLabel( program.issued );
          return (
            <Box key={ index } sx={ { display: 'grid', gap: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 2 } }>
              <Box sx={ { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 } }>
                <Typography component="h4" sx={ { m: 0, fontSize: '.9rem', fontWeight: 600 } }>{ program.name || `Program ${index + 1}` }</Typography>
                { programs.length > 1 && (
                  <Button size="small" color="error" startIcon={ <DeleteOutlineOutlinedIcon fontSize="small" /> } onClick={ () => set( 'programs', programs.filter( ( _, position ) => position !== index ) ) }>Remove</Button>
                ) }
              </Box>
              <FormGrid>
                <Box data-wide>
                  <TextField
                    label="Program name"
                    required
                    value={ program.name || '' }
                    onChange={ event => setProgram( index, { name: event.target.value } ) }
                    error={ Boolean( errors[`program-${index}`] ) }
                    helperText={ errors[`program-${index}`] || 'e.g. Computer Science' }
                    fullWidth
                    slotProps={ labelAbove }
                  />
                </Box>
                <TextField label="Duration" value={ program.duration || '' } onChange={ event => setProgram( index, { duration: event.target.value } ) } placeholder="6 months" helperText="Optional" fullWidth slotProps={ labelAbove } />
                <SuggestField label="Result" value={ program.result } onChange={ next => setProgram( index, { result: next } ) } options={ COMMON_RESULTS } helperText="Optional, as printed, e.g. Excellent · 9.0" />
                <MonthField label="Issued" value={ issuedMonth } onChange={ next => setProgram( index, { _issuedMonth: next } ) } helperText="Optional" />
                <Box />
                <UploadField label="Certificate (PDF)" kind="pdf" value={ program.credential } onChange={ next => setProgram( index, { credential: next } ) } helperText="Optional. Without a file the page shows no link." />
                <UploadField
                  label="Preview image"
                  kind="image"
                  value={ program.preview }
                  onChange={ next => setProgram( index, { preview: next } ) }
                  onImageSize={ ( { width, height } ) => {
                    const shape = width > height ? 'landscape' : 'portrait';
                    if ( program._shape !== shape ) {setProgram( index, { _shape: shape } );}
                  } }
                  helperText="Optional. A wide image gets a wide frame."
                />
              </FormGrid>
            </Box>
          );
        } ) }
        { errors.programs && <FormHelperText error>{ errors.programs }</FormHelperText> }
        { programs.length < MAX_PROGRAMS && (
          <Button size="small" color="inherit" variant="outlined" startIcon={ <AddOutlinedIcon /> } onClick={ () => set( 'programs', [...programs, blankProgram()] ) } sx={ { justifySelf: 'start' } }>Add program</Button>
        ) }
      </FormSection>
    </Box>
  );
}
