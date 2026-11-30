'use client';

import useSiteContent from '@/features/content/hooks/useSiteContent';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Image from 'next/image';
import NextLink from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Kicker, PageHeading, SectionTitle } from '../../styles/PublicLayout.styles';
import { ServicesScreen } from '../../styles/Services.styles';
import { createQueryHref, getAllowedValue } from '../../utils/url-state';
import CappedList from '../CappedList';
import { CapabilityList, DetailCopy, DetailPanel, DiscussAction, EvidenceCard, EvidenceLink, EvidenceRole, EvidenceStack, SelectorLayout, ServiceButton, ServiceSelector, ServiceTitle } from './ServicesContent.styles';


const compactServiceLabels = {
  frontend: 'Frontend',
  ui: 'UI & Perf.',
  fullstack: 'Full-stack'
};

// Performance was merged into UI; old links keep landing on the matching tab.
const legacyServices = { performance: 'ui' };

/** The role and project that back up a capability; empty when the project or its role is gone. */
function evidenceFor( service, { experiences, projects } ) {
  const project = projects.find( item => item.slug === service?.project );
  const role = project && experiences.find( item => item.slug === project.experienceSlug );
  if ( !project || !role ) {return {};}
  return { project, role, href: `/resume?section=experience&role=${role.slug}&panel=projects&project=${project.slug}` };
}

export default function ServicesContent() {
  const content = useSiteContent();
  const { services } = content;
  const serviceSlugs = services.map( item => item.slug );
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get( 'service' );
  // Own keys only: ?service=constructor must not reach Object.prototype.
  const legacy = Object.hasOwn( legacyServices, requested || '' ) ? legacyServices[requested] : null;
  const selectedSlug = legacy || getAllowedValue( searchParams, 'service', serviceSlugs, serviceSlugs[0] );
  const selected = services.find( item => item.slug === selectedSlug );
  const { project, role, href } = evidenceFor( selected, content );

  const selectService = ( slug ) => {
    router.replace( createQueryHref( pathname, searchParams, { service: slug } ), { scroll: false } );
  };

  const onTabKeyDown = event => {
    const currentIndex = serviceSlugs.indexOf( selectedSlug );
    let nextIndex = null;
    if ( event.key === 'ArrowUp' || event.key === 'ArrowLeft' ) {nextIndex = ( currentIndex - 1 + services.length ) % services.length;}
    if ( event.key === 'ArrowDown' || event.key === 'ArrowRight' ) {nextIndex = ( currentIndex + 1 ) % services.length;}
    if ( event.key === 'Home' ) {nextIndex = 0;}
    if ( event.key === 'End' ) {nextIndex = services.length - 1;}
    if ( nextIndex === null ) {return;}
    event.preventDefault();
    selectService( serviceSlugs[nextIndex] );
    // The event's target is gone by the next frame: find the tabs now, focus after the re-render.
    const tabs = event.currentTarget.parentElement?.parentElement?.querySelectorAll( '[role="tab"]' );
    requestAnimationFrame( () => tabs?.[nextIndex]?.focus() );
  };

  return (
    <ServicesScreen component="section" aria-labelledby="services-title">
      <PageHeading component="header">
        <Box>
          <Kicker component="p">Engineering focus</Kicker>
          <SectionTitle component="h1" id="services-title">How I contribute to product teams.</SectionTitle>
        </Box>
      </PageHeading>

      <SelectorLayout>
        <ServiceSelector component="ol" role="tablist" aria-label="Capabilities">
          { services.map( service => (
            <Box component="li" key={ service.slug } role="presentation">
              <ServiceButton
                id={ `service-tab-${service.slug}` }
                type="button"
                role="tab"
                aria-selected={ service.slug === selectedSlug }
                aria-label={ service.title }
                aria-controls="service-panel"
                tabIndex={ service.slug === selectedSlug ? 0 : -1 }
                onKeyDown={ onTabKeyDown }
                onClick={ () => selectService(service.slug) }
              >
                <Typography component="span" data-service-number>{ service.number }</Typography>
                <Typography component="span" data-service-label>{ service.title }</Typography>
                <Typography component="span" data-service-compact>{ compactServiceLabels[service.slug] || service.title }</Typography>
              </ServiceButton>
            </Box>
          ) ) }
        </ServiceSelector>

        <DetailPanel component="article" id="service-panel" role="tabpanel" aria-labelledby={ `service-tab-${selected.slug}` } key={ selected.slug }>
          <DetailCopy>
            <Kicker component="p">{ selected.title }</Kicker>
            <ServiceTitle component="h2">{ selected.description }</ServiceTitle>
            <CappedList list={ CapabilityList } component="ul" aria-label={ `${selected.title} capabilities` }>
              { selected.capabilities.map( capability => <Box component="li" key={ capability }>{ capability }</Box> ) }
            </CappedList>
            <DiscussAction component={ NextLink } href="/contact?topic=role">
              Discuss a role
              { ' ' }
              <Box component="span" aria-hidden="true">→</Box>
            </DiscussAction>
          </DetailCopy>

          { project && (
            <EvidenceCard component="aside" aria-label="Where I did this">
              <Kicker component="p">Where I did this</Kicker>
              <EvidenceRole>
                <Box component="span" data-logo><Box component={ Image } src={ role.logo } alt="" width={ 40 } height={ 40 }/></Box>
                <Box>
                  <Typography component="p">{ role.role }</Typography>
                  <Typography component="p">
                    { role.company }
                    { ' ' }
                    ·
                    { ' ' }
                    { role.dates }
                  </Typography>
                </Box>
              </EvidenceRole>
              <Typography component="p" data-project>{ project.title }</Typography>
              <CappedList list={ EvidenceStack } rows={ 3 } component="ul" aria-label={ `${project.title} technologies` }>
                { project.technologies.map( item => <Box component="li" key={ item }>{ item }</Box> ) }
              </CappedList>
              <EvidenceLink component={ NextLink } href={ href }>
                See the project
                { ' ' }
                <Box component="span" aria-hidden="true">→</Box>
              </EvidenceLink>
            </EvidenceCard>
          ) }
        </DetailPanel>
      </SelectorLayout>
    </ServicesScreen>
  );
}
