'use client';

import Box from '@mui/material/Box';
import useSiteContent from '@/features/content/hooks/useSiteContent';
import { Kicker } from '../../styles/PublicLayout.styles';
import { AboutDomains, AboutNarrative, AboutSummary, AboutTitle, AboutViewRoot, FactRail, FactRow, VisuallyHidden } from './AboutView.styles';

// "This site" is a colophon note, so it always closes the rail; every other fact keeps the
// owner's order (including a label the page does not know yet).
const COLOPHON = 'This site';
const byColophonLast = ( [a], [b] ) => Number( a === COLOPHON ) - Number( b === COLOPHON );

export default function AboutView() {
  const { about } = useSiteContent();
  const facts = [...( about.facts || [] )].sort( byColophonLast );
  return (
    <AboutViewRoot component="article" aria-labelledby="about-title">
      <AboutNarrative>
        <Kicker component="p">Profile</Kicker>
        <AboutTitle component="h2" id="about-title">Dependable interfaces for banking and commerce teams.</AboutTitle>
        <AboutSummary component="p">{ about.summary }</AboutSummary>
        <AboutDomains component="ul" aria-label="Product domains">
          { ( about.domains || [] ).map( domain => <Box component="li" key={ domain }>{ domain }</Box> ) }
        </AboutDomains>
      </AboutNarrative>

      <Box component="section" aria-labelledby="profile-facts-title" sx={ { minWidth: 0 } }>
        <VisuallyHidden component="h3" id="profile-facts-title">Working profile</VisuallyHidden>
        <FactRail component="dl">
          { facts.map( ( [label, value] ) => (
            <FactRow key={ label } data-focus={ label === 'Focus' || undefined } data-colophon={ label === COLOPHON || undefined }>
              <Box component="dt">{ label }</Box>
              <Box component="dd">{ value }</Box>
            </FactRow>
          ) ) }
        </FactRail>
      </Box>
    </AboutViewRoot>
  );
}
