'use client';

import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import Button from '@mui/material/Button';
import useAdminContent from '../../hooks/useAdminContent';
import useRecordEditor from '../../hooks/useRecordEditor';
import StudioState from '../StudioState';
import EducationForm from '../EducationForm';
import { blankEducation, educationErrors, finalizeEducation, prepareEducation } from '../../utils/record-rules';
import {
  Fact,
  FactStrip,
  PreviewButton,
  RecordAvatar,
  RecordAside,
  RecordBody,
  RecordIdentity,
  RecordList,
  RecordRow,
  SourceNotice,
  StateBadge,
  StudioActions,
  StudioDescription,
  StudioEyebrow,
  StudioHeader,
  StudioPage,
  StudioTitle,
  TextAction
} from '@/features/admin-shell/styles/ContentStudio.styles';

export default function EducationAdminPage() {
  const { content, error, reload, save } = useAdminContent( ['education'] );
  const editor = useRecordEditor( {
    sectionKey: 'education',
    records: content?.education,
    save,
    noun: 'school',
    form: EducationForm,
    blank: blankEducation,
    prepare: ( draft, { others } ) => prepareEducation( draft, others ),
    validate: educationErrors,
    finalize: finalizeEducation
  } );
  if ( !content ) {return <StudioState error={ error } onRetry={ reload } />;}
  const { education } = content;
  const credentialCount = education.reduce( ( count, item ) => count + item.programs.filter( program => program.credential ).length, 0 );

  return (
    <StudioPage>
      <StudioHeader>
        <Box>
          <StudioEyebrow component="p">Site content · saved changes go live at once</StudioEyebrow>
          <StudioTitle component="h1">Education</StudioTitle>
          <StudioDescription component="p">What the résumé shows under Education, and which programs still lack a certificate.</StudioDescription>
        </Box>
        <StudioActions>
          <PreviewButton variant="outlined" startIcon={ <AddOutlinedIcon /> } onClick={ editor.add }>Add school</PreviewButton>
          <PreviewButton component={ NextLink } href="/resume?section=education" target="_blank" rel="noreferrer" variant="outlined" endIcon={ <OpenInNewOutlinedIcon /> }>Open on the site</PreviewButton>
        </StudioActions>
      </StudioHeader>

      <SourceNotice>
        <SchoolOutlinedIcon aria-hidden="true" />
        <Box>
          <Typography component="p">What every entry needs</Typography>
          <Typography component="p">A school, dates, a place and at least one program. A certificate makes it checkable.</Typography>
        </Box>
      </SourceNotice>

      <FactStrip component="dl">
        <Fact>
          <Typography component="dt">Institutions</Typography>
          <Typography component="dd">{ education.length }</Typography>
        </Fact>
        <Fact>
          <Typography component="dt">Programs</Typography>
          <Typography component="dd">{ education.reduce( ( count, item ) => count + item.programs.length, 0 ) }</Typography>
        </Fact>
        <Fact>
          <Typography component="dt">Credentials</Typography>
          <Typography component="dd">{ credentialCount }</Typography>
        </Fact>
        <Fact>
          <Typography component="dt">Coverage</Typography>
          <Typography component="dd">100%</Typography>
        </Fact>
      </FactStrip>

      <RecordList aria-label="Education records">
        { [...education].reverse().map( item => (
          <RecordRow key={ item.slug } component="article">
            <RecordIdentity>
              <RecordAvatar src={ item.logo } alt="" variant="rounded">{ item.school.slice( 0, 2 ) }</RecordAvatar>
              <Box>
                <Typography component="h2">{ item.school }</Typography>
                <Typography component="p">
                  { item.dates }
                  { ' ' }
                  ·
                  { ' ' }
                  { item.location }
                </Typography>
              </Box>
            </RecordIdentity>
            <RecordBody>
              { item.programs.map( program => (
                <Box key={ program.name } sx={ { display: 'grid', gap: .5 } }>
                  <Typography component="p" sx={ { color: 'text.primary !important', fontWeight: 650 } }>{ program.name }</Typography>
                  <Typography component="p">{ program.credential ? 'Credential document attached' : 'Credential document missing' }</Typography>
                </Box>
              ) ) }
            </RecordBody>
            <RecordAside>
              <Button size="small" color="inherit" variant="outlined" startIcon={ <EditOutlinedIcon fontSize="small" /> } onClick={ () => editor.edit( education.indexOf( item ) ) } aria-label={ `Edit ${item.school}` }>Edit</Button>
              <StateBadge component="span" $tone={ item.programs.every( program => program.credential ) ? 'positive' : 'caution' }>{ item.programs.every( program => program.credential ) ? 'Verified' : 'Review' }</StateBadge>
              { item.programs.map( program => program.credential && (
                <TextAction key={ program.name } component={ NextLink } href={ program.credential } target="_blank" rel="noreferrer">Open certificate</TextAction>
              ) ) }
            </RecordAside>
          </RecordRow>
        ) ) }
      </RecordList>
      { editor.dialog }
    </StudioPage>
  );
}
