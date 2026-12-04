'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import NextLink from 'next/link';
import { BodyCopy, Kicker } from '../../styles/PublicLayout.styles';
import { CompanyProjects, ExperienceViewRoot, FactLabel, FactValue, MyPart, NumberedList, OverviewBlock, PanelTab, PartList, PanelTabs, ProjectAside, ProjectMeta, ProjectSelector, ProjectSummary, ProjectTitle, RoleDetail, RoleFacts, RoleGallery, RoleOverview, RolePanel, RoleTitle, TagList } from './ExperienceView.styles';
import { capitalize } from '../../utils/text';
import { yearRange } from '../../utils/career';
import CareerTrack from '../CareerTrack';
import useProjectGallery from '../../hooks/useProjectGallery';
import CappedList from '../CappedList';

// Short screens scroll the contributions sooner instead of hiding any.
const contributionsShown = () => {
  if ( window.matchMedia( '(max-height: 600px), (max-height: 430px) and (orientation: landscape)' ).matches ) {return 1;}
  if ( window.matchMedia( '(max-height: 739px), (max-width: 680px) and (max-height: 859px)' ).matches ) {return 2;}
  return 5;
};

/** Facts a recruiter scans first: when, where, what kind of product (and which products, when several). */
const roleFacts = role => [
  // Date range, not a computed duration: counting conventions differ (LinkedIn counts the end month).
  ['Period', `${role.startLabel} – ${role.endLabel}`],
  ['Market', role.markets.join( ', ' )],
  ['Domain', role.domains.join( ', ' )],
  // One project is named by the Projects tab already; only list them when there are several.
  ...( role.projectTitles.length > 1 ? [['Projects', role.projectTitles.join( ' · ' )]] : [] )
// Market and domain come from the role's projects: a role with none on the site leaves them out.
].filter( ( [, value] ) => value );

// Only what the role column does not already say: the client, and the period when a role has
// several projects (each then has its own).
const projectLine = ( project, several ) => [
  project.client && `for ${project.client}`,
  several && project.period
].filter( Boolean ).join( ' · ' );

// A live link is offered only for a public product.
const liveLink = project => ( project.confidentiality === 'public' && /^https:\/\//.test( project.live || '' ) ? project.live : '' );

function Tags( { items, label } ) {
  return (
    <CappedList list={ TagList } rows={ 3 } component="ul" aria-label={ label }>
      { ( items || [] ).map( item => <Box component="li" key={ item }>{ item }</Box> ) }
    </CappedList>
  );
}

export default function ExperienceView( { roles, role, panel, panels, projects: companyProjects, project, headingRef, trackRef, onPanelChange, onPanelKeyDown, projectHref, onRoleChange, onTimelineKeyDown } ) {
  const gallery = useProjectGallery( { images: project?.media?.images, title: project?.title } );
  const several = companyProjects.length > 1;
  const showGallery = panel === 'projects' && Boolean( gallery.area );
  return (
    <ExperienceViewRoot>
      <CareerTrack ref={ trackRef } roles={ roles } activeSlug={ role.slug } onSelect={ onRoleChange } onKeyDown={ onTimelineKeyDown }/>

      <RoleDetail component="article" key={ role.slug } data-gallery={ showGallery || undefined }>
        { /* The left column: the role, then (on a project with images) its images in the room below. */ }
        <Box data-side>
          <Box component="header">
            <Kicker component="p">
              { role.company }
              <Box component="span" data-dates>{ ` · ${role.dates}` }</Box>
            </Kicker>
            <RoleTitle component="h2" ref={ headingRef } tabIndex="-1">{ role.role }</RoleTitle>
            <RoleFacts component="ul" aria-label="Role at a glance">
              { roleFacts( role ).map( ( [label, value] ) => (
                <Box component="li" key={ label }>
                  <FactLabel component="span">{ label }</FactLabel>
                  <FactValue component="span">{ value }</FactValue>
                </Box>
              ) ) }
            </RoleFacts>
          </Box>
          { showGallery && <RoleGallery key={ project?.slug }>{ gallery.area }</RoleGallery> }
        </Box>

        <PanelTabs role="tablist" aria-label="Role details" sx={ { '--active': Math.max( 0, panels.indexOf( panel ) ), '--count': panels.length } }>
          { panels.map( item => (
            <PanelTab
              type="button"
              role="tab"
              aria-selected={ panel === item }
              aria-controls="role-panel"
              id={ `role-tab-${item}` }
              tabIndex={ panel === item ? 0 : -1 }
              key={ item }
              onKeyDown={ onPanelKeyDown }
              onClick={ () => onPanelChange( item ) }
            >
              { capitalize( item ) }
            </PanelTab>
          ) ) }
        </PanelTabs>

        <RolePanel id="role-panel" role="tabpanel" aria-labelledby={ `role-tab-${panel}` } key={ `${role.slug}-${panel}` } data-panel={ panel }>
          { panel === 'overview' && (
            <RoleOverview>
              <BodyCopy component="p">{ role.summary }</BodyCopy>
              { role.outcome && (
                <OverviewBlock>
                  <FactLabel component="h3">Outcome</FactLabel>
                  <BodyCopy component="p">{ role.outcome }</BodyCopy>
                </OverviewBlock>
              ) }
              <OverviewBlock>
                <FactLabel component="h3">Key contributions</FactLabel>
                <CappedList list={ NumberedList } count={ contributionsShown } component="ol">
                  { role.contributions.map( ( item, index ) => (
                    <Box component="li" key={ item }>
                      <Typography component="span" aria-hidden="true">
                        0
                        { index + 1 }
                      </Typography>
                      <Box component="span">{ item }</Box>
                    </Box>
                  ) ) }
                </CappedList>
              </OverviewBlock>
              <OverviewBlock>
                <FactLabel component="h3">Core stack</FactLabel>
                <Tags items={ role.stack } label="Core technology stack"/>
              </OverviewBlock>
            </RoleOverview>
          ) }
          { panel === 'projects' && project && (
            <CompanyProjects data-single={ companyProjects.length === 1 || undefined }>
              { several && (
                <ProjectAside>
                  <ProjectSelector component="ol" aria-label={ `${role.company} projects` }>
                    { companyProjects.map( item => (
                      <Box component="li" key={ item.slug }>
                        <Button
                          component={ NextLink }
                          href={ projectHref( item.slug ) }
                          replace
                          scroll={ false }
                          aria-current={ item.slug === project.slug ? 'true' : undefined }
                        >
                          { item.title }
                          <Box component="span" data-years>{ `\u00a0· ${yearRange( item.period )}` }</Box>
                        </Button>
                      </Box>
                    ) ) }
                  </ProjectSelector>
                </ProjectAside>
              ) }
              <ProjectSummary>
                <ProjectTitle>
                  <Typography component="h3">{ project.title }</Typography>
                  <Box data-actions>
                    { liveLink( project ) && (
                      <Box component="a" href={ liveLink( project ) } target="_blank" rel="noreferrer" data-live aria-label={ `Visit site: ${project.title} (opens in a new tab)` }>
                        Visit site ↗
                      </Box>
                    ) }
                    { gallery.trigger }
                  </Box>
                </ProjectTitle>
                { projectLine( project, several ) && <ProjectMeta component="p">{ projectLine( project, several ) }</ProjectMeta> }
                <BodyCopy component="p">{ project.summary }</BodyCopy>
                { project.contributions?.length > 0 && (
                  <MyPart component="div">
                    <Box component="span">My part:</Box>
                    <CappedList list={ PartList } count={ contributionsShown } component="ul" aria-label={ `My part in ${project.title}` }>
                      { project.contributions.map( line => <Box component="li" key={ line }>{ line }</Box> ) }
                    </CappedList>
                  </MyPart>
                ) }
                <Tags items={ project.technologies } label={ `${project.title} technologies` }/>
              </ProjectSummary>
            </CompanyProjects>
          ) }
        </RolePanel>
      </RoleDetail>
      { gallery.viewer }
    </ExperienceViewRoot>
  );
}
