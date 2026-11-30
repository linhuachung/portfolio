'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import { StudioPage } from '@/features/admin-shell/styles/ContentStudio.styles';

/** Loading or failed state while a content page waits for the admin API. */
export default function StudioState( { error, onRetry } ) {
  return (
    <StudioPage aria-busy={ !error }>
      { error ? (
        <Alert severity="error" variant="outlined" action={ <Button color="inherit" size="small" onClick={ onRetry }>Try again</Button> }>{ error }</Alert>
      ) : (
        <>
          <Skeleton width={ 240 } height={ 44 } />
          <Skeleton variant="rounded" height={ 96 } />
          <Skeleton variant="rounded" height={ 320 } />
        </>
      ) }
    </StudioPage>
  );
}
