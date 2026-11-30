'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';

/**
 * Something on this page failed to render. Says so plainly, offers to try again (Next's `reset`)
 * and a way out. `home` is where the second button goes: the site, or the admin overview.
 */
export default function ErrorView( { onRetry, home = '/', homeLabel = 'Go to the home page', fullScreen = false } ) {
  return (
    <Box
      component="section"
      role="alert"
      sx={ {
        minHeight: fullScreen ? '100dvh' : '60dvh',
        display: 'grid',
        placeContent: 'center',
        gap: 2,
        padding: 3,
        color: 'text.primary',
        textAlign: 'center'
      } }
    >
      <Typography component="h1" sx={ { fontSize: 'clamp(1.4rem, 3.5vw, 2rem)', fontWeight: 600, letterSpacing: '-.02em' } }>This page could not be shown.</Typography>
      <Typography component="p" sx={ { color: 'text.secondary' } }>Something went wrong while loading it. Trying again usually works.</Typography>
      <Box sx={ { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1, mt: 1 } }>
        { onRetry && <Button onClick={ () => onRetry() } variant="contained" disableElevation sx={ { bgcolor: 'text.primary', color: 'background.default', '&:hover': { bgcolor: 'text.primary', opacity: .9 } } }>Try again</Button> }
        <Button component={ NextLink } href={ home } variant="outlined" color="inherit">{ homeLabel }</Button>
      </Box>
    </Box>
  );
}
