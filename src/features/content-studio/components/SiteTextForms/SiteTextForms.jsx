'use client';

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import ArrowDownwardOutlinedIcon from '@mui/icons-material/ArrowDownwardOutlined';
import ArrowUpwardOutlinedIcon from '@mui/icons-material/ArrowUpwardOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import FormHelperText from '@mui/material/FormHelperText';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FACT_LABELS, INDUSTRIES } from '@/features/catalogs/places-and-kinds';
import useDragReorder, { DRAG_ROW_SX, moveItem } from '../../hooks/useDragReorder';
import DragHandle from '../DragHandle';
import { LINK_PREFIXES, TEXT_LIMITS, blankService, handleOf, industriesFromProjects, linkFrom, unbackedSkills } from '../../utils/site-text-rules';
import { FormGrid, FormSection } from '../FormLayout';
import ListEditor from '../ListEditor';
import SuggestField from '../SuggestField';
import TechnologyPicker from '../TechnologyPicker';

const labelAbove = { inputLabel: { shrink: true } };
const inDialog = { select: { MenuProps: { disablePortal: true } }, inputLabel: { shrink: true } };
const LOCATIONS = ['Ho Chi Minh City, Vietnam', 'Hanoi, Vietnam', 'Da Nang, Vietnam', 'Singapore', 'Remote'];

const counter = ( text, limit ) => `${String( text || '' ).length}/${limit}`;

function Card( { title, actions, children, ...rest } ) {
  return (
    <Box { ...rest } sx={ { ...DRAG_ROW_SX, display: 'grid', gap: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 2 } }>
      <Box sx={ { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 } }>
        <Typography component="h4" sx={ { m: 0, fontSize: '.9rem', fontWeight: 600 } }>{ title }</Typography>
        <Box sx={ { display: 'flex', alignItems: 'center' } }>{ actions }</Box>
      </Box>
      { children }
    </Box>
  );
}

function MoveButtons( { index, count, noun, onMove, onRemove, handle } ) {
  return (
    <>
      { count > 1 && handle && <DragHandle { ...handle } /> }
      <IconButton size="small" aria-label={ `Move ${noun} ${index + 1} up` } disabled={ index === 0 } onClick={ () => onMove( index, -1 ) }><ArrowUpwardOutlinedIcon fontSize="small" /></IconButton>
      <IconButton size="small" aria-label={ `Move ${noun} ${index + 1} down` } disabled={ index === count - 1 } onClick={ () => onMove( index, 1 ) }><ArrowDownwardOutlinedIcon fontSize="small" /></IconButton>
      { count > 1 && <Button size="small" color="error" startIcon={ <DeleteOutlineOutlinedIcon fontSize="small" /> } onClick={ onRemove }>Remove</Button> }
    </>
  );
}

const moved = ( list, index, step ) => {
  const next = [...list];
  [next[index], next[index + step]] = [next[index + step], next[index]];
  return next;
};

/** Name, title, links and the two sentences the home page and search results show. */
export function ProfileTextForm( { value, onChange, errors = {}, context } ) {
  const set = ( key, next ) => onChange( { ...value, [key]: next } );
  const roles = ( context?.experiences || [] ).map( item => item.role );
  return (
    <Box sx={ { display: 'grid', gap: 3 } }>
      <FormSection title="Who you are">
        <FormGrid>
          <TextField label="Name" required value={ value.name || '' } onChange={ event => set( 'name', event.target.value ) } error={ Boolean( errors.name ) } helperText={ errors.name } fullWidth slotProps={ labelAbove } />
          <SuggestField label="Title" required value={ value.role } onChange={ next => set( 'role', next ) } options={ ['Frontend Engineer', ...roles] } error={ errors.role } helperText="Shown next to your name on every page." />
          <SuggestField label="Based in" required value={ value.location } onChange={ next => set( 'location', next ) } options={ LOCATIONS } error={ errors.location } />
          <TextField label="Contact email" required type="email" value={ value.email || '' } onChange={ event => set( 'email', event.target.value ) } error={ Boolean( errors.email ) } helperText={ errors.email || 'The Email buttons open this address.' } fullWidth slotProps={ labelAbove } />
          <TextField
            label="LinkedIn"
            required
            value={ handleOf( value.linkedin, LINK_PREFIXES.linkedin ) }
            onChange={ event => set( 'linkedin', linkFrom( event.target.value, LINK_PREFIXES.linkedin ) ) }
            error={ Boolean( errors.linkedin ) }
            helperText={ errors.linkedin || 'Your handle, or paste the whole profile address.' }
            fullWidth
            slotProps={ { inputLabel: { shrink: true }, input: { startAdornment: <InputAdornment position="start">linkedin.com/in/</InputAdornment> } } }
          />
          <TextField
            label="GitHub"
            required
            value={ handleOf( value.github, LINK_PREFIXES.github ) }
            onChange={ event => set( 'github', linkFrom( event.target.value, LINK_PREFIXES.github ) ) }
            error={ Boolean( errors.github ) }
            helperText={ errors.github || 'Your username.' }
            fullWidth
            slotProps={ { inputLabel: { shrink: true }, input: { startAdornment: <InputAdornment position="start">github.com/</InputAdornment> } } }
          />
        </FormGrid>
      </FormSection>
      <FormSection title="What people read first">
        <FormGrid>
          <Box data-wide>
            <TextField
              label="Home page introduction"
              required
              value={ value.introduction || '' }
              onChange={ event => set( 'introduction', event.target.value ) }
              multiline
              minRows={ 2 }
              error={ Boolean( errors.introduction ) }
              helperText={ errors.introduction || `The sentence under the home page title · ${counter( value.introduction, TEXT_LIMITS.introduction )}` }
              fullWidth
              slotProps={ labelAbove }
            />
          </Box>
          <Box data-wide>
            <TextField
              label="Search description"
              value={ value.headline || '' }
              onChange={ event => set( 'headline', event.target.value ) }
              multiline
              minRows={ 2 }
              error={ Boolean( errors.headline ) }
              helperText={ errors.headline || `Shown in Google results and link previews · ${counter( value.headline, TEXT_LIMITS.headline )}` }
              fullWidth
              slotProps={ labelAbove }
            />
          </Box>
        </FormGrid>
      </FormSection>
    </Box>
  );
}

/** The About panel: a short profile, the domains you know, and up to five labelled facts. */
export function AboutForm( { value, onChange, errors = {}, context } ) {
  const set = ( key, next ) => onChange( { ...value, [key]: next } );
  const facts = value.facts || [];
  const domains = value.domains || [];
  const suggestions = industriesFromProjects( context?.projects ).filter( item => !domains.includes( item ) );
  const freeLabels = FACT_LABELS.filter( label => !facts.some( ( [used] ) => used === label ) );
  const setFact = ( index, pair ) => set( 'facts', facts.map( ( fact, position ) => ( position === index ? pair : fact ) ) );
  return (
    <Box sx={ { display: 'grid', gap: 3 } }>
      <FormSection title="Profile">
        <TextField label="Summary" required value={ value.summary || '' } onChange={ event => set( 'summary', event.target.value ) } multiline minRows={ 3 } error={ Boolean( errors.summary ) } helperText={ errors.summary || `The paragraph on Résumé › About · ${counter( value.summary, TEXT_LIMITS.summary )}` } fullWidth slotProps={ labelAbove } />
        <Box sx={ { display: 'grid', gap: 1 } }>
          <Autocomplete
            multiple
            freeSolo
            options={ INDUSTRIES }
            value={ domains }
            onChange={ ( _, next ) => set( 'domains', next.map( item => String( item ).trim() ).filter( Boolean ) ) }
            renderValue={ ( items, getItemProps ) => items.map( ( item, index ) => {
              const { key, ...chipProps } = getItemProps( { index } );
              return <Chip key={ key } size="small" variant="outlined" label={ item } { ...chipProps } />;
            } ) }
            slotProps={ { popper: { disablePortal: true } } }
            renderInput={ params => <TextField { ...params } label="Domains" error={ Boolean( errors.domains ) } helperText={ errors.domains || 'Chips under the profile. Pick or type, then Enter.' } slotProps={ { ...params.slotProps, inputLabel: { ...params.slotProps?.inputLabel, shrink: true } } } /> }
          />
          { suggestions.length > 0 && (
            <Button size="small" color="inherit" startIcon={ <AutoAwesomeOutlinedIcon fontSize="small" /> } onClick={ () => set( 'domains', [...domains, ...suggestions] ) } sx={ { justifySelf: 'start' } }>
              { `Add from my projects: ${suggestions.join( ', ' )}` }
            </Button>
          ) }
        </Box>
      </FormSection>
      <FormSection title="Facts" hint="Shown in this order beside the profile. Focus is set larger as the statement; This site always comes last and only on large screens.">
        { facts.map( ( [label, text], index ) => (
          <Box key={ index } sx={ { display: 'grid', gridTemplateColumns: 'minmax(140px, .4fr) minmax(0, 1fr) auto', gap: 1, alignItems: 'start' } }>
            <TextField select label="Label" value={ label } onChange={ event => setFact( index, [event.target.value, text] ) } fullWidth slotProps={ inDialog }>
              { [label, ...freeLabels].filter( Boolean ).map( item => <MenuItem key={ item } value={ item }>{ item }</MenuItem> ) }
            </TextField>
            <TextField label={ label || 'Value' } value={ text } onChange={ event => setFact( index, [label, event.target.value] ) } fullWidth slotProps={ labelAbove } />
            <IconButton aria-label={ `Remove fact ${label}` } onClick={ () => set( 'facts', facts.filter( ( _, position ) => position !== index ) ) } sx={ { mt: .75 } }><CloseOutlinedIcon fontSize="small" /></IconButton>
          </Box>
        ) ) }
        { errors.facts && <FormHelperText error>{ errors.facts }</FormHelperText> }
        { freeLabels.length > 0 && (
          <Button size="small" color="inherit" variant="outlined" startIcon={ <AddOutlinedIcon /> } onClick={ () => set( 'facts', [...facts, [freeLabels[0], '']] ) } sx={ { justifySelf: 'start' } }>Add fact</Button>
        ) }
      </FormSection>
    </Box>
  );
}

/** Expertise tabs: each area with what you do and one project that proves it. */
export function ServicesForm( { value, onChange, errors = {}, context } ) {
  const services = Array.isArray( value ) ? value : [];
  const projects = context?.projects || [];
  const setService = ( index, patch ) => onChange( services.map( ( service, position ) => ( position === index ? { ...service, ...patch } : service ) ) );
  const drag = useDragReorder( ( from, to ) => onChange( moveItem( services, from, to ) ) );
  return (
    <Box sx={ { display: 'grid', gap: 2 } }>
      { services.map( ( service, index ) => (
        <Card
          key={ service.slug || index }
          { ...drag.rowProps( index ) }
          title={ `${String( index + 1 ).padStart( 2, '0' )} · ${service.title || 'New area'}` }
          actions={ <MoveButtons index={ index } count={ services.length } noun="area" handle={ drag.handleProps( index ) } onMove={ ( at, step ) => onChange( moved( services, at, step ) ) } onRemove={ () => onChange( services.filter( ( _, position ) => position !== index ) ) } /> }
        >
          <FormGrid>
            <TextField label="Title" required value={ service.title || '' } onChange={ event => setService( index, { title: event.target.value } ) } helperText="The tab name, e.g. Frontend Engineering" fullWidth slotProps={ labelAbove } />
            <TextField select label="Project that proves it" required value={ projects.some( project => project.slug === service.project ) ? service.project : '' } onChange={ event => setService( index, { project: event.target.value } ) } helperText="Shown as “Where I did this”." fullWidth slotProps={ inDialog }>
              { projects.map( project => <MenuItem key={ project.slug } value={ project.slug }>{ `${project.title} · ${project.employer}` }</MenuItem> ) }
            </TextField>
            <Box data-wide>
              <TextField label="What you do" required value={ service.description || '' } onChange={ event => setService( index, { description: event.target.value } ) } multiline minRows={ 2 } helperText={ `The heading of the tab · ${counter( service.description, 140 )}` } fullWidth slotProps={ labelAbove } />
            </Box>
            <Box data-wide>
              <ListEditor label="Capabilities" itemNoun="capability" value={ service.capabilities } onChange={ next => setService( index, { capabilities: next } ) } softLimit={ 60 } />
            </Box>
          </FormGrid>
          { errors[`service-${index}`] && <FormHelperText error>{ errors[`service-${index}`] }</FormHelperText> }
        </Card>
      ) ) }
      { errors.services && <FormHelperText error>{ errors.services }</FormHelperText> }
      <Button size="small" color="inherit" variant="outlined" startIcon={ <AddOutlinedIcon /> } onClick={ () => onChange( [...services, blankService()] ) } sx={ { justifySelf: 'start' } }>Add area</Button>
    </Box>
  );
}

/** Skill groups: technologies from the catalog, each in one group, with a note when nothing backs one up. */
export function SkillsForm( { value, onChange, errors = {}, context } ) {
  const groups = Array.isArray( value ) ? value : [];
  const setGroup = ( index, patch ) => onChange( groups.map( ( group, position ) => ( position === index ? { ...group, ...patch } : group ) ) );
  const drag = useDragReorder( ( from, to ) => onChange( moveItem( groups, from, to ) ) );
  return (
    <Box sx={ { display: 'grid', gap: 2 } }>
      { groups.map( ( group, index ) => {
        const unbacked = unbackedSkills( group.items, context?.experiences, context?.projects );
        return (
          <Card
            key={ index }
            { ...drag.rowProps( index ) }
            title={ group.group || `Group ${index + 1}` }
            actions={ <MoveButtons index={ index } count={ groups.length } noun="group" handle={ drag.handleProps( index ) } onMove={ ( at, step ) => onChange( moved( groups, at, step ) ) } onRemove={ () => onChange( groups.filter( ( _, position ) => position !== index ) ) } /> }
          >
            <TextField label="Group name" required value={ group.group || '' } onChange={ event => setGroup( index, { group: event.target.value } ) } error={ Boolean( errors[`group-${index}`] ) } helperText={ errors[`group-${index}`] || 'e.g. Frontend' } fullWidth slotProps={ labelAbove } />
            <TechnologyPicker
              label="Skills"
              value={ group.items }
              onChange={ items => setGroup( index, { items } ) }
              exclude={ groups.filter( ( _, position ) => position !== index ).flatMap( other => other.items || [] ) }
              whereUsed={ name => groups.find( ( other, position ) => position !== index && ( other.items || [] ).some( item => item.toLowerCase() === name.toLowerCase() ) )?.group }
            />
            { unbacked.length > 0 && (
              <Alert severity="info" variant="outlined">{ `No role or project lists ${unbacked.join( ', ' )}, so ${unbacked.length === 1 ? 'it shows' : 'they show'} without employer logos.` }</Alert>
            ) }
          </Card>
        );
      } ) }
      { errors.skills && <FormHelperText error>{ errors.skills }</FormHelperText> }
      { (
        <Button size="small" color="inherit" variant="outlined" startIcon={ <AddOutlinedIcon /> } onClick={ () => onChange( [...groups, { group: '', items: [] }] ) } sx={ { justifySelf: 'start' } }>Add group</Button>
      ) }
    </Box>
  );
}

/** Older tools: anything not already in a skill group. */
export function AlsoUsedForm( { value, onChange, context } ) {
  return (
    <TechnologyPicker
      label="Also used"
      value={ value }
      onChange={ onChange }
      exclude={ ( context?.skills || [] ).flatMap( group => group.items || [] ) }
      whereUsed={ name => ( context?.skills || [] ).find( group => ( group.items || [] ).some( item => item.toLowerCase() === name.toLowerCase() ) )?.group }
      helperText="The last row of Résumé › Skills, for tools you no longer use day to day."
    />
  );
}
