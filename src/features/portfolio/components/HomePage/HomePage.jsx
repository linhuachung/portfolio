'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import NextLink from 'next/link';
import CareerPath from '../CareerPath';
import CountUp from '../CountUp';
import ProfileAvatar from '../ProfileAvatar';
import SocialLinks from '../SocialLinks';
import useSiteContent from '@/features/content/hooks/useSiteContent';
import { buildCareerTimeline } from '../../utils/career';
import {
  CardSection,
  CvAction,
  CvRow,
  Eyebrow,
  HomeActions,
  HomeCopy,
  HomeScreen,
  HomeTitle,
  Identity,
  LiveDot,
  Positioning,
  PrimaryAction,
  ProfileCard,
  SecondaryAction,
  SectionLabel,
  StatGrid,
  StatusPill
} from './HomePage.styles';

export default function Home() {
  const { experiences, profile, projects } = useSiteContent();
  // The home page is static, so these figures are fixed at build time; whole years keep them stable.
  const career = buildCareerTimeline( experiences, projects );
  // The current role, or the latest one when none is current; the wording below says which.
  const lead = career.lead;
  const experienceHref = `/resume?section=experience${lead ? `&role=${lead.slug}` : ''}&panel=overview`;
  // [value, label, detail]: the market codes show under "Markets" where there is room.
  const stats = [
    [`${career.totalYears}+`, 'Years'],
    [career.companyCount, 'Companies'],
    [career.marketCount, 'Markets', career.marketCodes.join( ' · ' )]
  ];

  return (
    <HomeScreen component="section" aria-labelledby="home-title">
      <HomeCopy>
        <Eyebrow component="p">
          { profile.name }
          { ' ' }
          <Box component="span" aria-hidden="true">—</Box>
          { ' ' }
          { profile.role }
        </Eyebrow>
        <HomeTitle component="h1" id="home-title">Complex forms and API‑driven workflows for banking and commerce.</HomeTitle>
        <Positioning component="p">{ profile.introduction || 'Frontend engineering across banking, commerce, and internal operations—where reliable workflows matter as much as visual polish.' }</Positioning>
        <HomeActions>
          <PrimaryAction component={ NextLink } href={ experienceHref }>View Experience</PrimaryAction>
          <SecondaryAction component={ NextLink } href="/contact">
            Get in touch
            { ' ' }
            <Box component="span" aria-hidden="true">→</Box>
          </SecondaryAction>
        </HomeActions>
      </HomeCopy>

      <ProfileCard component="aside" aria-label="Professional identity">
        <CardSection>
          <Identity>
            <ProfileAvatar size={ 128 } priority ring ringGap={ 9 }/>
            <Box>
              <StatusPill component="span">
                { lead?.isCurrent && <LiveDot aria-hidden="true"/> }
                { lead?.isCurrent ? 'Building at' : 'Previously at' }
                { ' ' }
                { lead?.shortLabel }
              </StatusPill>
              <Typography component="p">{ profile.name }</Typography>
              <Typography component="p">
                { lead?.role }
                { ' ' }
                ·
                { ' ' }
                { lead?.shortLabel }
              </Typography>
              <Typography component="p">
                <LocationOnOutlinedIcon aria-hidden="true" fontSize="inherit"/>
                { profile.location }
              </Typography>
            </Box>
          </Identity>
          <SocialLinks/>
        </CardSection>

        <CvRow>
          <SectionLabel component="p">Résumé</SectionLabel>
          <CvAction download data-filled>
            <Box component="span" aria-hidden="true">↓</Box>
            { ' ' }
            Download PDF
          </CvAction>
          <CvAction>
            View online
            { ' ' }
            <Box component="span" aria-hidden="true">↗</Box>
          </CvAction>
        </CvRow>

        <StatGrid component="ul" aria-label="Career at a glance">
          { stats.map( ( [value, label, detail], index ) => (
            <Box component="li" key={ label }>
              <Typography component="span" data-value><CountUp value={ value } delay={ 520 + index * 90 }/></Typography>
              <Typography component="span" data-label>{ label }</Typography>
              { detail && <Typography component="span" data-detail>{ detail }</Typography> }
            </Box>
          ) ) }
        </StatGrid>

        <CardSection data-path>
          <SectionLabel component="p">Career path</SectionLabel>
          <CareerPath roles={ career.roles }/>
        </CardSection>
      </ProfileCard>
    </HomeScreen>
  );
}
