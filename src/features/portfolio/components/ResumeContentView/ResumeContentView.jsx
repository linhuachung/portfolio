'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import useSiteContent from '@/features/content/hooks/useSiteContent';
import ResumeLink from '../ResumeLink';
import { createQueryHref, getAllowedValue } from '../../utils/url-state';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef } from 'react';
import { Kicker } from '../../styles/PublicLayout.styles';
import { ResumeScreen } from '../../styles/Resume.styles';
import { CareerStats, CompactCareer, CvButton, CvLinks, HeadingAside, HeadingIdentity, IdentityLine, RAIL_ROW_QUERY, ResumeContent, ResumeHeading, ResumeRail, ResumeTitle } from './ResumeContentView.styles';
import ProfileAvatar from '../ProfileAvatar';
import { SideRailItem } from '../SideRail';
import CountUp from '../CountUp';
import SocialLinks from '../SocialLinks';
import { buildCareerTimeline } from '../../utils/career';
import { RESUME_PANELS, RESUME_SECTIONS as resumeSections } from '../../constants/resume';
import { capitalize } from '../../utils/text';
import ExperienceView from '../ExperienceView';
import SkillsView from '../SkillsView';
import EducationView from '../EducationView';
import AboutView from '../AboutView';


export default function ResumeContentView() {
  const { experiences, profile, projects } = useSiteContent();
  const roles = experiences.map( item => item.slug );
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const headingRef = useRef( null );
  const trackRef = useRef( null );
  // How the last role change happened: a pointer click moves focus to the role heading,
  // arrow keys keep focus on the timeline.
  const roleChangeSource = useRef( null );
  const section = getAllowedValue( searchParams, 'section', resumeSections, 'experience' );
  // Tenure depends on today's date; this view only renders in the browser (see ResumePage's Suspense).
  const career = useMemo( () => buildCareerTimeline( experiences, projects ), [experiences, projects] );
  // Without a role in the URL the résumé opens on the current (or latest) role.
  const roleSlug = getAllowedValue( searchParams, 'role', roles, career.lead?.slug );
  const roleIndex = career.roles.findIndex( item => item.slug === roleSlug );
  const role = career.roles[roleIndex];
  const roleProjects = projects.filter( item => item.experienceSlug === roleSlug );
  // A role with no projects on the site has only its overview: no empty Projects tab.
  const panels = roleProjects.length ? RESUME_PANELS : RESUME_PANELS.slice( 0, 1 );
  const panel = getAllowedValue( searchParams, 'panel', panels, 'overview' );
  const roleProjectSlugs = roleProjects.map( item => item.slug );
  const projectSlug = getAllowedValue( searchParams, 'project', roleProjectSlugs, roleProjectSlugs[0] );
  const project = roleProjects.find( item => item.slug === projectSlug );
  const stats = [
    [`${career.totalYears}+ yrs`, 'experience'],
    [career.companyCount, 'companies'],
    [career.projectCount, 'products'],
    [career.marketCount, career.marketCodes.join( ' · ' )]
  ];

  // Tabs, roles and projects are views of one page: replace the URL so Back leaves the résumé.
  // Quick key presses arrive before the URL updates: each change builds on the last one asked for.
  const pendingQuery = useRef( null );
  useEffect( () => { pendingQuery.current = null; }, [searchParams] );
  const updateState = updates => {
    const href = createQueryHref( pathname, pendingQuery.current || searchParams, updates );
    pendingQuery.current = new URLSearchParams( href.split( '?' )[1] || '' );
    router.replace( href, { scroll: false } );
  };

  useEffect( () => {
    const source = roleChangeSource.current;
    roleChangeSource.current = null;
    if ( source === 'pointer' ) {headingRef.current?.focus();}
    if ( source === 'keyboard' ) {trackRef.current?.querySelector( '[aria-current="step"]' )?.focus();}
  }, [roleSlug] );

  // The open panel stays open; a new role's Projects tab starts at its first project.
  const selectRole = ( slug, source ) => {
    if ( slug === ( pendingQuery.current?.get( 'role' ) || roleSlug ) ) {return;}
    roleChangeSource.current = source;
    updateState( { section: 'experience', role: slug, project: null } );
  };

  const onTimelineKeyDown = event => {
    // Up/Down cover the stacked (vertical) layout used on tall phones.
    const direction = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
    const pendingRole = pendingQuery.current?.get( 'role' );
    const fromIndex = pendingRole ? Math.max( 0, career.roles.findIndex( item => item.slug === pendingRole ) ) : roleIndex;
    let nextIndex = direction ? ( fromIndex + direction + career.roles.length ) % career.roles.length : null;
    if ( event.key === 'Home' ) {nextIndex = 0;}
    if ( event.key === 'End' ) {nextIndex = career.roles.length - 1;}
    if ( nextIndex === null ) {return;}
    event.preventDefault();
    selectRole( career.roles[nextIndex].slug, 'keyboard' );
  };

  const onPanelKeyDown = event => {
    const currentIndex = panels.indexOf( panel );
    let nextIndex = null;
    if ( event.key === 'ArrowLeft' ) {nextIndex = ( currentIndex - 1 + panels.length ) % panels.length;}
    if ( event.key === 'ArrowRight' ) {nextIndex = ( currentIndex + 1 ) % panels.length;}
    if ( event.key === 'Home' ) {nextIndex = 0;}
    if ( event.key === 'End' ) {nextIndex = panels.length - 1;}
    if ( nextIndex === null ) {return;}
    event.preventDefault();
    updateState( { panel: panels[nextIndex] } );
    // The event's target is gone by the next frame: find the tabs now, focus after the re-render.
    const tabs = event.currentTarget.parentElement?.querySelectorAll( '[role="tab"]' );
    requestAnimationFrame( () => tabs?.[nextIndex]?.focus() );
  };

  return (
    <ResumeScreen component="section" aria-labelledby="resume-title">
      <ResumeHeading component="header">
        <HeadingIdentity>
          <ProfileAvatar size={ 80 } priority/>
          <Box>
            <Kicker component="p">
              { profile.role }
              { ' ' }
              ·
              { ' ' }
              { `${career.startLabel}–${career.endLabel}` }
            </Kicker>
            <ResumeTitle component="h1" id="resume-title">{ profile.name }</ResumeTitle>
            <IdentityLine>
              <Typography component="span">
                <LocationOnOutlinedIcon aria-hidden="true" fontSize="inherit"/>
                { profile.location }
              </Typography>
              <SocialLinks variant="text"/>
            </IdentityLine>
            { /* Phones: the same facts in one line, plus the CV the header no longer has room for. */ }
            <CompactCareer>
              <Typography component="span">
                { `${career.totalYears}+ yrs · ${career.companyCount} companies` }
                <Box component="span" data-markets>{ ` · ${career.marketCount} markets` }</Box>
              </Typography>
              <Box>
                <ResumeLink as={ CvButton } download data-filled aria-label="CV, download PDF">
                  <Box component="span" aria-hidden="true">↓</Box>
                  { ' ' }
                  CV
                </ResumeLink>
                <ResumeLink as={ CvButton } aria-label="View CV online, opens in a new tab">
                  View
                  { ' ' }
                  <Box component="span" aria-hidden="true">↗</Box>
                </ResumeLink>
              </Box>
            </CompactCareer>
          </Box>
        </HeadingIdentity>
        <HeadingAside data-aside>
          <CareerStats component="ul" aria-label="Career at a glance">
            { stats.map( ( [value, label], index ) => (
              <Box component="li" key={ label }>
                <Box component="strong"><CountUp value={ value } delay={ 300 + index * 80 }/></Box>
                { label }
              </Box>
            ) ) }
          </CareerStats>
          <CvLinks>
            <ResumeLink as={ CvButton } download data-filled>
              <Box component="span" aria-hidden="true">↓</Box>
              { ' ' }
              Download CV
            </ResumeLink>
            <ResumeLink>
              View online
              { ' ' }
              <Box component="span" aria-hidden="true">↗</Box>
            </ResumeLink>
          </CvLinks>
        </HeadingAside>
      </ResumeHeading>

      <ResumeRail component="nav" aria-label="Resume sections" horizontalAt={ RAIL_ROW_QUERY }>
        { resumeSections.map( ( item, index ) => (
          <SideRailItem
            key={ item }
            aria-current={ item === section ? 'page' : undefined }
            onClick={ () => updateState( { section: item } ) }
            number={ String( index + 1 ).padStart( 2, '0' ) }
            label={ capitalize( item ) }
          />
        ) ) }
      </ResumeRail>

      <ResumeContent key={ section }>
        { section === 'experience' && !role && <Typography component="p" sx={ { color: 'text.secondary', pt: 2 } }>No roles are listed yet.</Typography> }
        { section === 'experience' && role && (
          <ExperienceView
            roles={ career.roles }
            role={ role }
            panel={ panel }
            panels={ panels }
            projects={ roleProjects }
            project={ project }
            headingRef={ headingRef }
            trackRef={ trackRef }
            onPanelChange={ nextPanel => updateState( { panel: nextPanel } ) }
            projectHref={ nextProject => createQueryHref( pathname, searchParams, { panel: 'projects', project: nextProject } ) }
            onPanelKeyDown={ onPanelKeyDown }
            onRoleChange={ slug => selectRole( slug, 'pointer' ) }
            onTimelineKeyDown={ onTimelineKeyDown }
          />
        ) }
        { section === 'skills' && <SkillsView/> }
        { section === 'education' && <EducationView/> }
        { section === 'about' && <AboutView/> }
      </ResumeContent>
    </ResumeScreen>
  );
}
