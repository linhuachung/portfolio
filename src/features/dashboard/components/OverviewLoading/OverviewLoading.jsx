'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import useMediaQuery from '@mui/material/useMediaQuery';
import { OverviewPage } from '../../styles/Overview.styles';

export default function OverviewLoading() {
  const reduceMotion = useMediaQuery( '(prefers-reduced-motion: reduce)', { noSsr: true } );
  const animation = reduceMotion ? false : 'pulse';
  return (
    <OverviewPage aria-busy="true" aria-label="Loading overview">
      <Box sx={ { display: 'grid', gap: 1 } }>
        <Skeleton animation={ animation } variant="text" width={ 160 } />
        <Skeleton animation={ animation } variant="text" width="min(100%, 680px)" height={ 44 } />
        <Skeleton animation={ animation } variant="text" width="min(100%, 480px)" />
      </Box>
      <Skeleton animation={ animation } variant="rounded" height={ 140 } />
      <Skeleton animation={ animation } variant="rounded" height={ 96 } />
      <Skeleton animation={ animation } variant="rounded" height={ 220 } />
    </OverviewPage>
  );
}
