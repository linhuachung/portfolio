'use client';

import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { useMemo, useState } from 'react';
import {
  PreviewButton,
  RecordAside,
  RecordBody,
  RecordList,
  RecordRow,
  StudioActions,
  StudioDescription,
  StudioEyebrow,
  StudioHeader,
  StudioPage,
  StudioTitle,
  Tag,
  TagRow
} from '@/features/admin-shell/styles/ContentStudio.styles';
import useAdminContent from '../../hooks/useAdminContent';
import ContentEditor from '../ContentEditor';
import StudioState from '../StudioState';
import { AboutForm, AlsoUsedForm, ProfileTextForm, ServicesForm, SkillsForm } from '../SiteTextForms';
import { aboutErrors, prepareAbout, prepareAlsoUsed, prepareProfile, prepareServices, prepareSkills, profileErrors, servicesErrors, skillsErrors } from '../../utils/site-text-rules';

const SECTIONS = ['profile', 'about', 'services', 'skills', 'skillsAlsoUsed'];

// What each section is and where it shows, with a short preview of the current text.
const DESCRIPTIONS = {
  profile: {
    title: 'Name and introduction',
    where: 'Home, résumé header, contact page and the LinkedIn, GitHub and email links',
    preview: value => `${value.name} · ${value.role} — ${value.headline}`,
    tags: value => value.proofPoints || []
  },
  about: {
    title: 'About',
    where: 'Résumé › About',
    preview: value => value.summary,
    tags: value => value.domains || []
  },
  services: {
    title: 'Expertise',
    where: 'The Expertise page tabs',
    preview: value => value.map( service => service.title ).join( ' · ' ),
    tags: value => value.flatMap( service => service.capabilities || [] ).slice( 0, 6 )
  },
  skills: {
    title: 'Skills',
    where: 'Résumé › Skills',
    preview: value => value.map( group => `${group.group}: ${group.items.length}` ).join( ' · ' ),
    tags: value => value.flatMap( group => group.items ).slice( 0, 8 )
  },
  skillsAlsoUsed: {
    title: 'Also used',
    where: 'Résumé › Skills, last row',
    preview: value => `${value.length} older tools`,
    tags: value => value
  }
};

// The form for each section, what it stores and what it checks. `ctx` is the rest of the content.
const FORMS = {
  profile: { form: ProfileTextForm, prepare: prepareProfile, validate: profileErrors },
  about: { form: AboutForm, prepare: prepareAbout, validate: aboutErrors },
  services: { form: ServicesForm, prepare: prepareServices, validate: ( draft, ctx ) => servicesErrors( draft, ctx.projects ) },
  skills: { form: SkillsForm, prepare: prepareSkills, validate: skillsErrors },
  skillsAlsoUsed: { form: AlsoUsedForm, prepare: prepareAlsoUsed, validate: () => ( {} ) }
};

export default function SiteTextPage() {
  const { content, error, reload, save } = useAdminContent( [...SECTIONS, 'experiences', 'projects'] );
  const [editing, setEditing] = useState( null );
  const ctx = useMemo( () => ( { experiences: content?.experiences || [], projects: content?.projects || [], skills: content?.skills || [] } ), [content] );
  const config = editing ? FORMS[editing] : null;
  const validate = useMemo( () => ( config ? draft => config.validate( draft, ctx ) : undefined ), [config, ctx] );
  if ( !content ) {return <StudioState error={ error } onRetry={ reload } />;}

  return (
    <StudioPage>
      <StudioHeader>
        <Box>
          <StudioEyebrow component="p">Site content · saved changes go live at once</StudioEyebrow>
          <StudioTitle component="h1">Site text</StudioTitle>
          <StudioDescription component="p">Your introduction, About, Expertise and Skills, as the public pages show them.</StudioDescription>
        </Box>
        <StudioActions>
          <PreviewButton component={ NextLink } href="/" target="_blank" rel="noreferrer" variant="outlined" endIcon={ <OpenInNewOutlinedIcon /> }>Open the site</PreviewButton>
        </StudioActions>
      </StudioHeader>

      <RecordList aria-label="Site text sections">
        { SECTIONS.map( key => {
          const section = DESCRIPTIONS[key];
          const value = content[key];
          return (
            <RecordRow key={ key } component="article">
              <Box sx={ { display: 'grid', gap: .5 } }>
                <Typography component="h2" sx={ { fontSize: '1rem', fontWeight: 600 } }>{ section.title }</Typography>
                <Typography component="p" sx={ { color: 'text.secondary', fontSize: '.82rem' } }>{ section.where }</Typography>
              </Box>
              <RecordBody>
                <Typography component="p">{ section.preview( value ) }</Typography>
                <TagRow>{ section.tags( value ).map( tag => <Tag component="span" key={ tag }>{ tag }</Tag> ) }</TagRow>
              </RecordBody>
              <RecordAside>
                <Button size="small" color="inherit" variant="outlined" startIcon={ <EditOutlinedIcon fontSize="small" /> } onClick={ () => setEditing( key ) } aria-label={ `Edit ${section.title}` }>Edit</Button>
              </RecordAside>
            </RecordRow>
          );
        } ) }
      </RecordList>

      <ContentEditor
        open={ editing !== null }
        title={ editing ? `Edit ${DESCRIPTIONS[editing].title.toLowerCase()}` : '' }
        subtitle={ editing ? `Shown in: ${DESCRIPTIONS[editing].where}. Saving publishes it at once.` : undefined }
        value={ editing ? content[editing] : null }
        onClose={ () => setEditing( null ) }
        onSave={ data => save( editing, data ) }
        form={ config?.form }
        formContext={ ctx }
        prepare={ config?.prepare }
        validate={ validate }
      />
    </StudioPage>
  );
}
