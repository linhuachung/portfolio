'use client';

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { CONFIDENTIALITY, IMAGE_KINDS, MARKETS, PRODUCT_DOMAINS, marketCode } from '@/features/catalogs/places-and-kinds';
import { useEffect, useRef, useState } from 'react';
import { cleanTechnologies, periodMatchesRole, projectImageKind, projectPeriod } from '../../utils/record-rules';
import { FormGrid, FormSection } from '../FormLayout';
import AiWritingPanel from '../AiWritingPanel';
import GalleryField from '../GalleryField';
import ListEditor from '../ListEditor';
import VisibilityField from '../VisibilityField';
import MonthField from '../MonthField';
import SuggestField from '../SuggestField';
import TechnologyPicker from '../TechnologyPicker';

const labelAbove = { inputLabel: { shrink: true } };
const inDialog = { select: { MenuProps: { disablePortal: true } }, inputLabel: { shrink: true } };

/**
 * One project. It opens inside its role: the role's title and dates are the defaults and are
 * shown, never silently applied. Rarely changed fields fold away under "More details".
 */
export default function ProjectForm( { value, onChange, errors = {}, context } ) {
  const { others = [], context: content = {}, focus } = context || {};
  const experiences = content.experiences || [];
  const experience = experiences.find( item => item.slug === value.experienceSlug );
  const set = ( key, next ) => onChange( { ...value, [key]: next } );
  const setMany = patch => onChange( { ...value, ...patch } );
  const setMedia = patch => onChange( { ...value, media: { ...value.media, ...patch } } );
  const period = projectPeriod( value );
  const kind = projectImageKind( value );
  const isPublic = value.confidentiality === 'public';
  const images = value.media?.images || [];
  const [choosingRole, setChoosingRole] = useState( !experience || focus === 'role' );
  const imagesRef = useRef( null );
  const roleStack = cleanTechnologies( experience?.stack, 20 ).filter( name => !( value.technologies || [] ).some( item => item.toLowerCase() === name.toLowerCase() ) );
  const usedTechnologies = [...others.flatMap( item => item.technologies || [] ), ...experiences.flatMap( item => item.stack || [] )];
  const changedMore = [
    kind && kind !== 'Product interface',
    experience && value.role && value.role !== experience.role,
    value.client,
    value.media?.source
  ].filter( Boolean ).length;
  const [moreOpen, setMoreOpen] = useState( false );
  const moreHasError = Boolean( errors.imageKind );

  // "Add images" from the list opens the form at the images.
  useEffect( () => {
    if ( focus === 'images' ) {imagesRef.current?.scrollIntoView( { block: 'start' } );}
  }, [focus] );

  const chooseRole = slug => {
    const next = experiences.find( item => item.slug === slug );
    // A different role brings its title; dates are checked against it on save.
    setMany( { experienceSlug: slug, role: value.role && value.role !== experience?.role ? value.role : next?.role || '' } );
    setChoosingRole( false );
  };

  return (
    <Box sx={ { display: 'grid', gap: 3 } }>
      <Box sx={ { display: 'grid', gap: 1 } }>
        { experience && !choosingRole ? (
          <Typography component="p" sx={ { fontSize: '.9rem', color: 'text.secondary' } }>
            { 'In ' }
            <Box component="strong" sx={ { color: 'text.primary' } }>{ experience.shortLabel }</Box>
            { ` · ${experience.role} · ${experience.dates} · ` }
            <Link component="button" type="button" onClick={ () => setChoosingRole( true ) }>Change role</Link>
          </Typography>
        ) : (
          <TextField
            select
            label="Which role is it part of?"
            required
            value={ value.experienceSlug || '' }
            onChange={ event => chooseRole( event.target.value ) }
            error={ Boolean( errors.experienceSlug ) }
            helperText={ errors.experienceSlug || 'The company and dates come from the role.' }
            fullWidth
            // Opened from "Move to another role": the list is already open.
            slotProps={ focus === 'role' ? { ...inDialog, select: { ...inDialog.select, defaultOpen: true, autoFocus: true } } : inDialog }
          >
            { [...experiences].reverse().map( item => <MenuItem key={ item.slug } value={ item.slug }>{ `${item.shortLabel} · ${item.role} · ${item.dates}` }</MenuItem> ) }
          </TextField>
        ) }
      </Box>

      <FormSection title="When">
        { experience && periodMatchesRole( value, experience ) && <Typography component="p" sx={ { fontSize: '.82rem', color: 'text.secondary' } }>{ 'Same months as the role. Change them if the project ran for part of it.' }</Typography> }
        <FormGrid>
          <MonthField label="Started" required value={ period.start } onChange={ next => set( '_start', next ) } min={ experience?.start } max={ period.end || experience?.end || undefined } error={ errors.period && !period.start ? errors.period : undefined } />
          <Box sx={ { display: 'grid', gap: .5 } }>
            <MonthField label="Ended" value={ period.ongoing ? null : period.end } onChange={ next => set( '_end', next ) } min={ period.start || experience?.start } max={ experience?.end || undefined } disabled={ period.ongoing } error={ errors.period && period.start ? errors.period : undefined } />
            <FormControlLabel control={ <Switch checked={ period.ongoing } disabled={ Boolean( experience?.end ) && !period.ongoing } onChange={ event => set( '_ongoing', event.target.checked ) } /> } label={ experience?.end ? 'Still running (only while the role is current)' : 'Still running · shown as “Present”' } />
          </Box>
          { period.unreadable && <Box data-wide><Alert severity="warning" variant="outlined">{ `The stored period “${value.period}” could not be read. Pick the months again.` }</Alert></Box> }
        </FormGrid>
      </FormSection>

      <VisibilityField
        hidden={ Boolean( value.hidden ) }
        onChange={ next => set( 'hidden', next || undefined ) }
        blockedBy={ experience?.hidden ? experience.shortLabel || experience.company : '' }
        shownHint="Listed under its role on the résumé and on the work page."
        hiddenHint="Kept here only: the project is left off the public site."
      />

      <FormSection title="The project">
        <TextField label="Project name" required value={ value.title || '' } onChange={ event => set( 'title', event.target.value ) } error={ Boolean( errors.title ) } helperText={ errors.title || 'As people know the product.' } fullWidth slotProps={ labelAbove } />
        <Box sx={ { display: 'grid', gap: .75 } }>
          <Typography component="p" id="confidentiality-label" sx={ { fontSize: '.8rem', fontWeight: 600, color: errors.confidentiality ? 'error.main' : 'text.secondary' } }>Can anyone use the product? *</Typography>
          <ToggleButtonGroup data-invalid={ errors.confidentiality ? 'true' : undefined } tabIndex={ errors.confidentiality ? -1 : undefined } exclusive size="small" value={ value.confidentiality || null } onChange={ ( _, next ) => next && set( 'confidentiality', next ) } aria-labelledby="confidentiality-label">
            { CONFIDENTIALITY.map( item => <ToggleButton key={ item.value } value={ item.value } sx={ { textTransform: 'none', px: 2, fontFamily: 'inherit' } }>{ item.label }</ToggleButton> ) }
          </ToggleButtonGroup>
          <FormHelperText error={ Boolean( errors.confidentiality ) } sx={ { m: 0 } }>
            { errors.confidentiality || CONFIDENTIALITY.find( item => item.value === value.confidentiality )?.hint || 'Choose one. Public products can show a “Visit site” link.' }
          </FormHelperText>
          { value.confidentiality === 'internal' && images.length > 0 && (
            <Alert severity="info" variant="outlined">The images below still show on the site. Remove any that must stay private.</Alert>
          ) }
        </Box>
        <AiWritingPanel kind="project" record={ { ...value, employer: experience?.company || value.employer } } onApply={ set } />
        <TextField label="Summary" required value={ value.summary || '' } onChange={ event => set( 'summary', event.target.value ) } multiline minRows={ 2 } error={ Boolean( errors.summary ) } helperText={ errors.summary || `What the product is, in one sentence · ${( value.summary || '' ).length}/160` } fullWidth slotProps={ labelAbove } />
        <ListEditor label="Your part" itemNoun="contribution" hints={ ['My part (leads the list on the project)'] } value={ value.contributions } onChange={ next => set( 'contributions', next ) } softLimit={ 110 } helperText={ errors.contributions || 'Listed under “My part” on the project, the first one leading. Start each with a verb: Built, Led, Improved…' } error={ Boolean( errors.contributions ) } />
        <Box sx={ { display: 'grid', gap: 1 } }>
          <TechnologyPicker label="Technologies" value={ value.technologies } onChange={ next => set( 'technologies', next ) } extra={ usedTechnologies } helperText={ errors.technologies } error={ Boolean( errors.technologies ) } />
          { roleStack.length > 0 && (
            <Box sx={ { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: .75 } }>
              <Typography component="span" sx={ { fontSize: '.8rem', color: 'text.secondary' } }>{ `From your role at ${experience.shortLabel}:` }</Typography>
              { roleStack.map( name => (
                <Chip key={ name } size="small" variant="outlined" icon={ <AddOutlinedIcon /> } label={ name } onClick={ () => set( 'technologies', cleanTechnologies( [...( value.technologies || [] ), name] ) ) } aria-label={ `Add ${name}` } />
              ) ) }
              <Button size="small" color="inherit" onClick={ () => set( 'technologies', cleanTechnologies( [...( value.technologies || [] ), ...roleStack] ) ) }>Add all</Button>
            </Box>
          ) }
        </Box>
        { isPublic && (
          <TextField label="Live site" type="url" value={ value.live || '' } onChange={ event => set( 'live', event.target.value ) } placeholder="https://" error={ Boolean( errors.live ) } helperText={ errors.live || 'Optional. Shows a “Visit site” link.' } fullWidth slotProps={ labelAbove } />
        ) }
      </FormSection>


      <Box ref={ imagesRef } sx={ { scrollMarginTop: 16 } }>
        <FormSection title="Images" hint="Optional. Shown under the project on the résumé; anyone can open them full size.">
          <GalleryField showLabel={ false } value={ images } onChange={ next => setMedia( { images: next } ) } defaultAlt={ value.title ? `Screenshot of ${value.title}` : '' } />
          { errors.images && <FormHelperText error>{ errors.images }</FormHelperText> }
        </FormSection>
      </Box>

      <FormSection title="Where it was used">
        <FormGrid>
          <SuggestField label="Product domain" required value={ value.domain } onChange={ next => set( 'domain', next ) } options={ [...others.map( item => item.domain ), ...PRODUCT_DOMAINS] } error={ errors.domain } helperText="e.g. Digital banking" />
          <SuggestField label="Market" required value={ value.market } onChange={ next => set( 'market', next ) } options={ [...others.map( item => item.market ), ...MARKETS.map( item => item.name )] } error={ errors.market } helperText={ value.market ? `Counts in the Markets stat as ${marketCode( value.market )}` : 'Where its users are.' } />
        </FormGrid>
      </FormSection>

      <Accordion expanded={ moreOpen || moreHasError } onChange={ ( _, open ) => setMoreOpen( open ) } disableGutters elevation={ 0 } sx={ { border: 1, borderColor: 'divider', borderRadius: 2, '&::before': { display: 'none' } } }>
        <AccordionSummary expandIcon={ <ExpandMoreOutlinedIcon /> }>
          <Typography component="span" sx={ { fontWeight: 600, fontSize: '.92rem' } }>More details</Typography>
          <Typography component="span" sx={ { ml: 1, color: 'text.secondary', fontSize: '.85rem' } }>{ changedMore ? `· ${changedMore} changed` : '· image notes, your title, client' }</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <FormGrid>
            <TextField select label="What the images show" value={ kind || 'Product interface' } onChange={ event => set( '_imageKind', event.target.value ) } error={ Boolean( errors.imageKind ) } helperText={ errors.imageKind || 'Only for you; the site shows no caption.' } fullWidth slotProps={ inDialog }>
              { IMAGE_KINDS.map( item => <MenuItem key={ item.value } value={ item.value }>{ item.value }</MenuItem> ) }
            </TextField>
            <SuggestField label="Your title on this project" value={ value.role } onChange={ next => set( 'role', next ) } options={ [experience?.role, ...others.map( item => item.role )] } helperText={ experience ? `Leave as “${experience.role}” unless it differed.` : undefined } />
            <TextField label="Client" value={ value.client || '' } onChange={ event => set( 'client', event.target.value ) } helperText="When the work was for a client, e.g. a bank." fullWidth slotProps={ labelAbove } />
            <Box data-wide>
              <TextField label="Where the images came from" value={ value.media?.source || '' } onChange={ event => setMedia( { source: event.target.value } ) } helperText="A note for you; not shown on the site." fullWidth slotProps={ labelAbove } />
            </Box>
          </FormGrid>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}

