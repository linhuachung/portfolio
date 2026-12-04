'use client';

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import DriveFileMoveOutlinedIcon from '@mui/icons-material/DriveFileMoveOutlined';
import MoreVertOutlinedIcon from '@mui/icons-material/MoreVertOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { useMemo, useState } from 'react';
import { PreviewButton, RecordAvatar, StateBadge, StudioActions, StudioDescription, StudioEyebrow, StudioHeader, StudioPage, StudioTitle } from '@/features/admin-shell/styles/ContentStudio.styles';
import useAdminContent from '../../hooks/useAdminContent';
import useRecordEditor from '../../hooks/useRecordEditor';
import {
  blankExperience,
  blankProject,
  duplicateProject,
  experienceDeleteBlocker,
  experienceErrors,
  finalizeExperiences,
  finalizeProjects,
  prepareExperience,
  prepareProject,
  projectDeleteBlocker,
  projectErrors,
  projectPresetFor
} from '../../utils/record-rules';
import ExperienceForm from '../ExperienceForm';
import ProjectForm from '../ProjectForm';
import StudioState from '../StudioState';
import { hasDraft, hasPendingDraft } from '../../utils/device-drafts';
import { AddBar, ProjectList, ProjectRow, RoleHeader, RoleSection } from './WorkStudioPage.styles';

/** The project row's menu: copy it, or go straight to its images. */
function ProjectMenu( { project, onDuplicate, onImages, onMove } ) {
  const [anchor, setAnchor] = useState( null );
  const close = () => setAnchor( null );
  return (
    <>
      <IconButton size="small" aria-label={ `More actions for ${project.title}` } aria-haspopup="menu" onClick={ event => setAnchor( event.currentTarget ) }><MoreVertOutlinedIcon fontSize="small" /></IconButton>
      <Menu anchorEl={ anchor } open={ Boolean( anchor ) } onClose={ close }>
        <MenuItem onClick={ () => { close(); onImages(); } }>
          <ListItemIcon><AddPhotoAlternateOutlinedIcon fontSize="small" /></ListItemIcon>
          Add images
        </MenuItem>
        <MenuItem onClick={ () => { close(); onDuplicate(); } }>
          <ListItemIcon><ContentCopyOutlinedIcon fontSize="small" /></ListItemIcon>
          Duplicate
        </MenuItem>
        { onMove && (
          <MenuItem onClick={ () => { close(); onMove(); } }>
            <ListItemIcon><DriveFileMoveOutlinedIcon fontSize="small" /></ListItemIcon>
            Move to another role
          </MenuItem>
        ) }
      </Menu>
    </>
  );
}

/**
 * Work: every role with its projects, the way the résumé shows them. Roles and projects keep their
 * own dialogs and are stored as before; a project added inside a role starts from that role.
 */
export default function WorkStudioPage() {
  const { content, error, reload, save } = useAdminContent( ['experiences', 'projects', 'services'] );
  const experiences = content?.experiences;
  const projects = content?.projects;
  const [justAdded, setJustAdded] = useState( null );
  const [expanded, setExpanded] = useState( null );
  const context = useMemo( () => ( { experiences: experiences || [], projects: projects || [], services: content?.services || [] } ), [experiences, projects, content?.services] );

  const roleEditor = useRecordEditor( {
    sectionKey: 'experiences',
    records: experiences,
    save,
    noun: 'role',
    form: ExperienceForm,
    blank: blankExperience,
    prepare: ( draft, { others } ) => prepareExperience( draft, others ),
    validate: ( draft, { others, isNew } ) => experienceErrors( draft, others, { stored: isNew ? null : experiences?.find( item => item.slug === draft.slug ) } ),
    finalize: finalizeExperiences,
    deleteBlocker: experience => experienceDeleteBlocker( experience, context.projects ),
    context,
    onSaved: ( record, { isNew } ) => {
      setExpanded( record.slug || null );
      if ( isNew ) {setJustAdded( record );}
    }
  } );

  const projectEditor = useRecordEditor( {
    sectionKey: 'projects',
    records: projects,
    save,
    noun: 'project',
    form: ProjectForm,
    blank: blankProject,
    prepare: ( draft, { others } ) => prepareProject( draft, others, context.experiences ),
    validate: draft => projectErrors( draft, context.experiences ),
    finalize: finalizeProjects,
    deleteBlocker: project => projectDeleteBlocker( project, context.services ),
    copy: duplicateProject,
    context,
    onSaved: record => setExpanded( record.experienceSlug )
  } );

  if ( !content ) {return <StudioState error={ error } onRetry={ reload } />;}

  const roles = [...experiences].sort( ( a, b ) => String( b.start ).localeCompare( String( a.start ) ) );
  const current = roles.find( item => !item.end ) || roles[0];
  const openRole = expanded ?? current?.slug;
  const addProject = role => {
    setJustAdded( null );
    projectEditor.add( { ...blankProject(), ...projectPresetFor( role ) } );
  };

  return (
    <StudioPage>
      <StudioHeader>
        <Box>
          <StudioEyebrow component="p">Site content · saved changes go live at once</StudioEyebrow>
          <StudioTitle component="h1">Work</StudioTitle>
          <StudioDescription component="p">Your roles and the projects inside them, as the résumé shows them.</StudioDescription>
        </Box>
        <StudioActions>
          <PreviewButton variant="outlined" startIcon={ <AddOutlinedIcon /> } onClick={ () => roleEditor.add() }>Add role</PreviewButton>
          <PreviewButton variant="outlined" startIcon={ <AddOutlinedIcon /> } onClick={ () => addProject( current ) } disabled={ !current }>Add project</PreviewButton>
          <PreviewButton component={ NextLink } href="/resume?section=experience" target="_blank" rel="noreferrer" variant="outlined" endIcon={ <OpenInNewOutlinedIcon /> }>Open on the site</PreviewButton>
        </StudioActions>
      </StudioHeader>

      { justAdded && (
        <Alert
          severity="success"
          variant="outlined"
          onClose={ () => setJustAdded( null ) }
          action={ <Button color="inherit" size="small" onClick={ () => addProject( experiences.find( item => item.company === justAdded.company && item.start === justAdded.start ) || justAdded ) }>Add its first project</Button> }
        >
          { `${justAdded.company} is on your résumé.` }
        </Alert>
      ) }

      <Box component="section" aria-label="Roles and projects" sx={ { display: 'grid', gap: 1.5 } }>
        { roles.map( role => {
          const roleProjects = projects.map( ( project, index ) => ( { project, index } ) ).filter( item => item.project.experienceSlug === role.slug );
          const isCurrent = !role.end;
          return (
            <RoleSection key={ role.slug }>
              <Accordion expanded={ openRole === role.slug } onChange={ ( _, open ) => setExpanded( open ? role.slug : '' ) } disableGutters elevation={ 0 }>
                <AccordionSummary expandIcon={ <ExpandMoreOutlinedIcon /> } aria-controls={ `role-${role.slug}` }>
                  <RoleHeader>
                    <RecordAvatar src={ role.logo } alt="" variant="rounded">{ role.shortLabel?.slice( 0, 2 ) }</RecordAvatar>
                    <Box sx={ { minWidth: 0 } }>
                      <Typography component="h2">{ role.company }</Typography>
                      <Typography component="p">{ `${role.role} · ${role.dates}` }</Typography>
                    </Box>
                    <Box data-meta>
                      { hasPendingDraft( `experiences:${role.slug}`, role ) && <StateBadge component="span" $tone="caution">Draft on this device</StateBadge> }
                      { hasDraft( `projects:new:${role.slug}` ) && <StateBadge component="span" $tone="caution">Unsaved new project</StateBadge> }
                      { role.hidden && <StateBadge component="span" $tone="neutral">Hidden from site</StateBadge> }
                      { isCurrent && <StateBadge component="span" $tone="positive">Current</StateBadge> }
                      <Typography component="span">{ `${roleProjects.length} ${roleProjects.length === 1 ? 'project' : 'projects'}` }</Typography>
                    </Box>
                  </RoleHeader>
                </AccordionSummary>
                <AccordionDetails id={ `role-${role.slug}` }>
                  <Box sx={ { display: 'flex', justifyContent: 'flex-end', mb: 1 } }>
                    <Button size="small" color="inherit" variant="outlined" startIcon={ <EditOutlinedIcon fontSize="small" /> } onClick={ () => roleEditor.edit( experiences.indexOf( role ) ) }>Edit role</Button>
                  </Box>
                  <ProjectList component="ol" aria-label={ `${role.company} projects` }>
                    { roleProjects.map( ( { project, index } ) => {
                      const images = project.media?.images?.length || 0;
                      return (
                        <ProjectRow component="li" key={ project.slug }>
                          <Typography component="span" data-number>{ project.number }</Typography>
                          <Box sx={ { minWidth: 0 } }>
                            <Typography component="h3">{ project.title }</Typography>
                            <Typography component="p">{ [project.period, project.domain, project.market].filter( Boolean ).join( ' · ' ) }</Typography>
                          </Box>
                          <Box data-meta>
                            { hasPendingDraft( `projects:${project.slug}`, project ) && <StateBadge component="span" $tone="caution">Draft on this device</StateBadge> }
                            { ( project.hidden || role.hidden ) && <StateBadge component="span" $tone="neutral">{ project.hidden ? 'Hidden from site' : 'Hidden with its company' }</StateBadge> }
                            <StateBadge component="span" $tone={ project.confidentiality === 'public' ? 'positive' : 'neutral' }>{ project.confidentiality === 'public' ? 'Public' : 'Internal' }</StateBadge>
                            <Typography component="span">{ images ? `${images} ${images === 1 ? 'image' : 'images'}` : 'No images' }</Typography>
                          </Box>
                          <Box data-actions>
                            <Button size="small" color="inherit" variant="outlined" startIcon={ <EditOutlinedIcon fontSize="small" /> } onClick={ () => projectEditor.edit( index ) } aria-label={ `Edit ${project.title}` }>Edit</Button>
                            <ProjectMenu project={ project } onDuplicate={ () => projectEditor.duplicate( index ) } onImages={ () => projectEditor.edit( index, { focus: 'images' } ) } onMove={ ( experiences?.length || 0 ) > 1 ? () => projectEditor.edit( index, { focus: 'role' } ) : undefined } />
                          </Box>
                        </ProjectRow>
                      );
                    } ) }
                  </ProjectList>
                  <Button size="small" color="inherit" startIcon={ <AddOutlinedIcon /> } onClick={ () => addProject( role ) } sx={ { mt: 1, border: 1, borderStyle: 'dashed', borderColor: 'divider', width: '100%', justifyContent: 'flex-start', px: 2, py: 1 } }>
                    { hasDraft( `projects:new:${role.slug}` ) ? `Continue the unsaved project for ${role.shortLabel || role.company}` : `Add project to ${role.shortLabel || role.company}` }
                  </Button>
                </AccordionDetails>
              </Accordion>
            </RoleSection>
          );
        } ) }
      </Box>

      <AddBar>
        <Button variant="outlined" color="inherit" startIcon={ <AddOutlinedIcon /> } onClick={ () => roleEditor.add() }>Add a job</Button>
        <Button variant="outlined" color="inherit" startIcon={ <AddOutlinedIcon /> } onClick={ () => addProject( current ) } disabled={ !current }>Add a project</Button>
      </AddBar>

      { roleEditor.dialog }
      { projectEditor.dialog }
    </StudioPage>
  );
}
