'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Link from '@mui/material/Link';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { previousMonth } from '@/features/content/utils/dates';
import { useState } from 'react';
import { LIMITS, endsLastCurrentRole, logoForCompany, rolesEndedBy, suggestShortLabel } from '../../utils/record-rules';
import { FormGrid, FormSection } from '../FormLayout';
import AiWritingPanel from '../AiWritingPanel';
import ListEditor from '../ListEditor';
import MonthField from '../MonthField';
import SuggestField from '../SuggestField';
import TechnologyPicker from '../TechnologyPicker';
import UploadField from '../UploadField';
import VisibilityField from '../VisibilityField';

const labelAbove = { inputLabel: { shrink: true } };

/** One job: company, title and months, then what you did there. Dates and slugs are derived on save. */
export default function ExperienceForm( { value, onChange, errors = {}, context } ) {
  const { others = [], context: content = {} } = context || {};
  const set = ( key, next ) => onChange( { ...value, [key]: next } );
  const current = !value.end;
  const ending = rolesEndedBy( value, others );
  const endingLast = endsLastCurrentRole( value, others, ( content.experiences || [] ).find( item => item.slug && item.slug === value.slug ) );
  const previous = others.filter( item => item.start < ( value.start || '' ) ).sort( ( a, b ) => b.start.localeCompare( a.start ) )[0];
  const overlaps = previous?.end && value.start && previous.end === value.start;
  const usedTechnologies = [...others.flatMap( item => item.stack || [] ), ...( content.projects || [] ).flatMap( item => item.technologies || [] )];
  const roleSuggestions = [...others.map( item => item.role ), ...( content.projects || [] ).map( item => item.role )];
  // The timeline name follows the company unless the owner changes it.
  const [editingShortName, setEditingShortName] = useState( false );
  const shortName = value.shortLabel || suggestShortLabel( value.company );
  const reusableLogo = logoForCompany( value.company, others );

  return (
    <Box sx={ { display: 'grid', gap: 3 } }>
      <VisibilityField
        hidden={ Boolean( value.hidden ) }
        onChange={ next => set( 'hidden', next || undefined ) }
        shownHint="On the résumé, the timeline and the home page, with its projects."
        hiddenHint="Kept here only: the company and all of its projects are left off the public site."
      />
      <FormSection title="Company">
        { !value.logo && <Alert severity="info" variant="outlined">The logo is required: the timeline shows it. Upload it below, or reuse one you already have.</Alert> }
        <Box sx={ { display: 'grid', gap: .75 } }>
          <SuggestField
            label="Company"
            required
            value={ value.company }
            onChange={ next => set( 'company', next ) }
            options={ others.map( item => item.company ) }
            error={ errors.company }
            placeholder="NAB Innovation Centre Vietnam"
          />
          { editingShortName || errors.shortLabel ? (
            <TextField
              label="Timeline name"
              size="small"
              autoFocus={ editingShortName }
              value={ value.shortLabel || '' }
              onChange={ event => set( 'shortLabel', event.target.value.slice( 0, LIMITS.shortLabel ) ) }
              placeholder={ suggestShortLabel( value.company ) || 'NAB' }
              error={ Boolean( errors.shortLabel ) }
              helperText={ errors.shortLabel || `The short name on the career timeline · ${( value.shortLabel || '' ).length}/${LIMITS.shortLabel}` }
              sx={ { maxWidth: 280 } }
              slotProps={ labelAbove }
            />
          ) : (
            <Typography component="p" sx={ { fontSize: '.85rem', color: 'text.secondary' } }>
              { `Timeline name: ${shortName || '—'} · ` }
              <Link component="button" type="button" onClick={ () => setEditingShortName( true ) }>Change</Link>
            </Typography>
          ) }
        </Box>
        <UploadField label="Logo" kind="image" required value={ value.logo } onChange={ next => set( 'logo', next ) } error={ errors.logo } helperText="A square logo reads best. Shown on the timeline and the skills page." />
        { !value.logo && reusableLogo && (
          <Box sx={ { display: 'flex', alignItems: 'center', gap: 1.5 } }>
            <Box component="img" src={ reusableLogo } alt="" sx={ { width: 36, height: 36, borderRadius: 1, objectFit: 'contain' } } />
            <Typography component="span" sx={ { fontSize: '.85rem', color: 'text.secondary' } }>{ `You used this logo for ${value.company} before.` }</Typography>
            <Button size="small" variant="outlined" color="inherit" onClick={ () => set( 'logo', reusableLogo ) }>Use it</Button>
          </Box>
        ) }
      </FormSection>

      <FormSection title="Role and dates">
        <FormGrid>
          <Box data-wide>
            <SuggestField
              label="Job title"
              required
              value={ value.role }
              onChange={ next => set( 'role', next ) }
              options={ roleSuggestions }
              error={ errors.role }
              helperText="Pick a title you used before or type the exact one on your contract."
            />
          </Box>
          <MonthField label="Started" required value={ value.start } onChange={ next => set( 'start', next ) } max={ value.end || undefined } error={ errors.start } />
          <Box sx={ { display: 'grid', gap: .5 } }>
            <MonthField label="Left" value={ value.end } onChange={ next => next && set( 'end', next ) } min={ value.start } disabled={ current } error={ errors.end }/>
            <FormControlLabel
              control={ <Switch checked={ current } onChange={ event => set( 'end', event.target.checked ? null : value.start && value.start > previousMonth( thisMonth() ) ? value.start : previousMonth( thisMonth() ) ) } /> }
              label={ current ? 'I still work here · shown as “Present”' : 'I still work here' }
            />
          </Box>
          { ending.length > 0 && (
            <Box data-wide>
              <Alert severity="info" variant="outlined">
                { `Saving ends your role at ${ending.map( item => `${item.shortLabel} in ${item.label}` ).join( ', ' )}, the month before this one starts. You can change that date afterwards.` }
              </Alert>
            </Box>
          ) }
          { !current && !others.some( item => !item.end ) && (
            <Box data-wide>
              <Alert severity="warning" variant="outlined">
                No role will be marked current, so the résumé shows no “Present” job. Turn on “I still work here” if you still do.
                { endingLast && (
                  <FormControlLabel
                    sx={ { display: 'flex', mt: .5 } }
                    control={ <Checkbox size="small" checked={ Boolean( value._confirmNoCurrent ) } onChange={ event => set( '_confirmNoCurrent', event.target.checked ) } /> }
                    label="I no longer work at any company listed here"
                  />
                ) }
              </Alert>
            </Box>
          ) }
          { overlaps && (
            <Box data-wide>
              <Alert severity="warning" variant="outlined">{ `This starts in the month ${previous.shortLabel} ended, so the timeline counts that month twice.` }</Alert>
            </Box>
          ) }
        </FormGrid>
      </FormSection>

      <FormSection title="What you did">
        <AiWritingPanel kind="role" record={ value } onApply={ set } />
        <FormGrid>
          <Box data-wide>
            <TextField
              label="Summary"
              required
              value={ value.summary || '' }
              onChange={ event => set( 'summary', event.target.value ) }
              multiline
              minRows={ 2 }
              fullWidth
              error={ Boolean( errors.summary ) }
              helperText={ errors.summary || `First lines of the role on the résumé · ${( value.summary || '' ).length}/220` }
              slotProps={ labelAbove }
            />
          </Box>
          <Box data-wide>
            <ListEditor
              label="Key contributions"
              itemNoun="contribution"
              value={ value.contributions }
              onChange={ next => set( 'contributions', next ) }
              softLimit={ 120 }
              helperText={ errors.contributions || 'Numbered on the résumé. Start each with a verb: Built, Led, Improved…' }
              error={ Boolean( errors.contributions ) }
            />
          </Box>
          <Box data-wide>
            <TechnologyPicker
              label="Core stack"
              value={ value.stack }
              onChange={ next => set( 'stack', next ) }
              extra={ usedTechnologies }
              helperText={ errors.stack }
              error={ Boolean( errors.stack ) }
            />
          </Box>
        </FormGrid>
      </FormSection>
    </Box>
  );
}

function thisMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String( now.getMonth() + 1 ).padStart( 2, '0' )}`;
}
