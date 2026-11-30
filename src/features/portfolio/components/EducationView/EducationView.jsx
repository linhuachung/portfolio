'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import useSiteContent from '@/features/content/hooks/useSiteContent';
import Image from 'next/image';
import { parseYearRange } from '@/features/content/utils/dates';
import { Kicker } from '../../styles/PublicLayout.styles';
import { PanelTitle, StaticView } from '../../styles/Resume.styles';
import { CertificateThumb, CredentialLink, EducationCard, EducationCards, EducationHeader, EducationMarker, ProgramList, StudyBar, StudyStrip, StudyTicks } from './EducationView.styles';

// "2016–2022" → [2016, 2022]; "2020–Present" ends this year; unreadable text spans this year.
const yearsOf = dates => {
  const thisYear = new Date().getFullYear();
  const range = parseYearRange( dates );
  return range ? [range.start, range.end ?? thisYear] : [thisYear, thisYear];
};
// Each study period spans its years on one shared axis, so overlapping study reads as overlapping.
const barColumn = ( dates, firstYear ) => {
  const [start, end] = yearsOf( dates );
  return `${start - firstYear + 1} / ${end - firstYear + 2}`;
};
// Duration, result and issue date, whichever are set.
const detailsOf = program => [program.duration, program.result, program.issued].filter( Boolean ).join( ' · ' );
const shortSchool =school => school.replace( 'Ho Chi Minh City ', '' ).replace( ' Academy', '' );

export default function EducationView() {
  const { education } = useSiteContent();
  const firstYear = Math.min( ...education.map( item => yearsOf( item.dates )[0] ) );
  const lastYear = Math.max( ...education.map( item => yearsOf( item.dates )[1] ) );
  const stillStudying = education.some( item => parseYearRange( item.dates )?.end === null );
  const ticks = Array.from( { length: lastYear - firstYear + 1 }, ( _, index ) => firstYear + index );
  return (
    <StaticView component="article" aria-labelledby="education-title">
      <Kicker component="p">{ education.length ? `Education · ${firstYear}–${stillStudying ? 'Present' : lastYear}` : 'Education' }</Kicker>
      <PanelTitle component="h2" id="education-title">A computer science degree, sharpened by focused web training.</PanelTitle>

      <StudyStrip aria-hidden="true" sx={ { '--years': ticks.length } }>
        { education.map( ( item, index ) => (
          <StudyBar key={ item.slug } sx={ { gridColumn: barColumn( item.dates, firstYear ), gridRow: index + 1 } }>{ shortSchool( item.school ) }</StudyBar>
        ) ) }
        <StudyTicks>{ ticks.map( year => <Box component="span" key={ year }>{ year }</Box> ) }</StudyTicks>
      </StudyStrip>

      <EducationCards component="ol" aria-label="Education history">
        { education.map( item => (
          <EducationCard component="li" key={ item.slug }>
            <EducationHeader>
              <EducationMarker component="span">
                <Box component={ Image } src={ item.logo } alt="" width={ 48 } height={ 48 }/>
              </EducationMarker>
              <Box>
                <Typography component="h3">{ item.school }</Typography>
                <Typography component="p">
                  { item.kind }
                  { ' ' }
                  ·
                  { ' ' }
                  <Box component="span">{ item.dates }</Box>
                </Typography>
              </Box>
            </EducationHeader>
            <ProgramList component="ul">
              { item.programs.map( program => (
                <Box component="li" key={ program.name } data-preview={ program.preview ? true : undefined }>
                  { program.preview && (
                    <CertificateThumb component="span" data-shape={ program.previewShape || 'portrait' }>
                      <Box
                        component={ Image }
                        src={ program.preview }
                        alt=""
                        width={ program.previewShape === 'landscape' ? 160 : 84 }
                        height={ program.previewShape === 'landscape' ? 114 : 119 }
                      />
                    </CertificateThumb>
                  ) }
                  <Box>
                    <Typography component="p">{ program.name }</Typography>
                    { detailsOf( program ) && <Typography component="p">{ detailsOf( program ) }</Typography> }
                    { program.credential && (
                      <CredentialLink href={ program.credential } target="_blank" rel="noreferrer" aria-label={ `${program.name} — view credential` }>
                        { program.credentialLabel || 'View credential' }
                        { ' ' }
                        <Box component="span" aria-hidden="true">↗</Box>
                      </CredentialLink>
                    ) }
                  </Box>
                </Box>
              ) ) }
            </ProgramList>
          </EducationCard>
        ) ) }
      </EducationCards>
    </StaticView>
  );
}
