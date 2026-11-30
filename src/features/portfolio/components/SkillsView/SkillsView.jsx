'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Image from 'next/image';
import { useMemo } from 'react';
import useSiteContent from '@/features/content/hooks/useSiteContent';
import { Kicker } from '../../styles/PublicLayout.styles';
import { PanelTitle, StaticView } from '../../styles/Resume.styles';
import { buildCareerTimeline, skillRoles } from '../../utils/career';
import SkillIcon from '../SkillIcon';
import { AlsoUsed, CurrentStack, SkillItem, SkillsGrid, Usage, UsageLogos, VisuallyHidden } from './SkillsView.styles';
import CappedList from '../CappedList';

export default function SkillsView() {
  const { experiences, projects, skills, skillsAlsoUsed } = useSiteContent();
  // The current role depends on today's date; the résumé only renders in the browser.
  const { roles, lead } = useMemo( () => buildCareerTimeline( experiences, projects ), [experiences, projects] );
  // With no current role the strip shows the latest one, and says so.
  const stackLabel = lead?.isCurrent ? 'Current stack' : 'Latest stack';

  return (
    <StaticView component="article" aria-labelledby="skills-title">
      <Kicker component="p">Working toolkit</Kicker>
      <PanelTitle component="h2" id="skills-title">What I use day to day.</PanelTitle>

      <CurrentStack>
        <Typography component="p">
          { `${stackLabel} ·` }
          { ' ' }
          { lead?.shortLabel }
        </Typography>
        <CappedList rows={ 2 } component="ul" aria-label={ `${stackLabel} at ${lead?.shortLabel}` }>
          { ( lead?.stack || [] ).map( item => (
            <Box component="li" key={ item }>
              <SkillIcon name={ item }/>
              { item }
            </Box>
          ) ) }
        </CappedList>
      </CurrentStack>

      <SkillsGrid>
        { skills.map( group => (
          <Box component="section" key={ group.group }>
            <Typography component="h3">{ group.group }</Typography>
            <CappedList component="ul" aria-label={ `${group.group} skills` }>
              { group.items.map( item => {
                const usedAt = skillRoles( item, roles, projects );
                return (
                  <SkillItem component="li" key={ item }>
                    <SkillIcon name={ item }/>
                    <Typography component="span">{ item }</Typography>
                    { /* Where it was used, as employer logos; no year counts, which read inconsistently. */ }
                    { usedAt.length > 0 && (
                      <Usage component="span">
                        <UsageLogos component="span" aria-hidden="true">
                          { usedAt.map( role => <Box component={ Image } key={ role.slug } src={ role.logo } alt="" width={ 20 } height={ 20 }/> ) }
                        </UsageLogos>
                        <VisuallyHidden component="span">{ `Used at ${usedAt.map( role => role.shortLabel ).join( ', ' )}` }</VisuallyHidden>
                      </Usage>
                    ) }
                  </SkillItem>
                );
              } ) }
            </CappedList>
          </Box>
        ) ) }
      </SkillsGrid>

      <AlsoUsed>
        <Typography component="h3">Also used</Typography>
        <CappedList rows={ 2 } component="ul" aria-label="Also used skills">
          { skillsAlsoUsed.map( item => (
            <Box component="li" key={ item }>
              <SkillIcon name={ item }/>
              { item }
            </Box>
          ) ) }
        </CappedList>
      </AlsoUsed>
    </StaticView>
  );
}
